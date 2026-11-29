import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GenAI client lazily
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Fallback Indonesian Heuristic Parser
function parseExpensesHeuristically(text: string, referenceDate: string, customCategories: string[] = []) {
  const items: Array<{
    tanggal: string;
    kategori: string;
    keterangan: string;
    jumlah: number;
  }> = [];

  // Split clauses by commas, "dan", "sama", "terus", "lalu", newlines, semicolons
  const cleaned = text.replace(/(\r\n|\n|\r)/g, ', ');
  const clauses = cleaned.split(/,|\bdan\b|\bsama\b|\bterus\b|\blalu\b|;/gi);

  for (let clause of clauses) {
    clause = clause.trim();
    if (!clause) continue;

    // Detect amount patterns: e.g. 25rb, 25k, 50.000, 50000, 1.5jt, 150000, goceng, ceban, etc.
    let amount = 0;
    let matchedRaw = '';

    const slangMap: Record<string, number> = {
      goceng: 5000,
      ceban: 10000,
      noceng: 2000,
      gocap: 50000,
      cepek: 100000,
      seceng: 1000,
    };

    let foundSlang = false;
    for (const [slang, val] of Object.entries(slangMap)) {
      const slangRegex = new RegExp(`\\b${slang}\\b`, 'i');
      if (slangRegex.test(clause)) {
        amount = val;
        matchedRaw = slang;
        clause = clause.replace(slangRegex, '');
        foundSlang = true;
        break;
      }
    }

    if (!foundSlang) {
      // Regex for numbers like 25rb, 25k, 1.5jt, 50,000, 50000, rp 25.000
      const numMatch = clause.match(
        /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|k|ribu|jt|juta)?\b/i
      );
      if (numMatch) {
        matchedRaw = numMatch[0];
        let baseNumStr = numMatch[1].replace(',', '.');
        let multiplier = 1;
        const unit = (numMatch[2] || '').toLowerCase();

        if (unit === 'rb' || unit === 'k' || unit === 'ribu') {
          multiplier = 1000;
        } else if (unit === 'jt' || unit === 'juta') {
          multiplier = 1000000;
        } else {
          // If no unit, check if dot format like 25.000
          if (numMatch[1].includes('.') && numMatch[1].split('.')[1].length === 3) {
            baseNumStr = numMatch[1].replace(/\./g, '');
            multiplier = 1;
          }
        }

        const parsed = parseFloat(baseNumStr) * multiplier;
        if (!isNaN(parsed) && parsed > 0) {
          amount = Math.round(parsed);
          clause = clause.replace(matchedRaw, '');
        }
      }
    }

    if (amount > 0) {
      // Clean up description
      let desc = clause
        .replace(/\b(tadi|beli|habis|bayar|buat|ongkos|biaya|ngopi|makan|pesan)\b/gi, '')
        .replace(/^[^\w\s]+|[^\w\s]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (!desc) {
        desc = 'Pengeluaran';
      } else {
        // Capitalize first letter
        desc = desc.charAt(0).toUpperCase() + desc.slice(1);
      }

      // Categorize
      const lowerClause = (clause + ' ' + desc).toLowerCase();
      let category = 'Lainnya';

      // Check custom categories first
      for (const customCat of customCategories) {
        const catLower = customCat.toLowerCase();
        if (lowerClause.includes(catLower)) {
          category = customCat;
          break;
        }
      }

      if (category === 'Lainnya') {
        if (
          /kopi|makan|nasi|siang|malam|pagi|ayam|sarapan|es|minum|snack|camilan|bakso|mie|martabak|gofood|grabfood|shopeefood/i.test(
            lowerClause
          )
        ) {
          category = 'Makanan & Minuman';
        } else if (
          /bensin|pertalite|pertamax|parkir|ojol|gojek|grab|maxim|taksi|tol|kereta|krl|mrt|bus|angkot/i.test(
            lowerClause
          )
        ) {
          category = 'Transportasi';
        } else if (
          /pulsa|kuota|data|listrik|token|pdam|air|wifi|indihome|iuran|kos|kost|kontrakan/i.test(
            lowerClause
          )
        ) {
          category = 'Tagihan & Utilitas';
        } else if (
          /belanja|baju|celana|sepatu|tas|skincare|supermarket|pasar|indomaret|alfamart/i.test(
            lowerClause
          )
        ) {
          category = 'Belanja';
        } else if (/nonton|bioskop|game|steam|netflix|spotify|hiburan|jalan/i.test(lowerClause)) {
          category = 'Hiburan';
        } else if (/obat|dokter|apotek|vitamin|klinik|periksa|sakit/i.test(lowerClause)) {
          category = 'Kesehatan';
        } else if (/buku|kursus|les|spp|sekolah|kuliah/i.test(lowerClause)) {
          category = 'Pendidikan';
        }
      }

      items.push({
        tanggal: referenceDate,
        kategori: category,
        keterangan: desc,
        jumlah: amount,
      });
    }
  }

  return items;
}

// Extract endpoint
app.post('/api/extract-expenses', async (req, res) => {
  try {
    const { text, referenceDate, categories } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({
        success: false,
        error: 'Teks pengeluaran wajib diisi.',
        items: [],
        rawText: text || '',
      });
      return;
    }

    const todayDate = referenceDate || new Date().toISOString().split('T')[0];
    const activeCategories: string[] =
      Array.isArray(categories) && categories.length > 0
        ? categories
        : [
            'Makanan & Minuman',
            'Transportasi',
            'Belanja',
            'Tagihan & Utilitas',
            'Hiburan',
            'Kesehatan',
            'Pendidikan',
            'Lainnya',
          ];

    const ai = getAIClient();

    // If Gemini is available, use it for contextual parsing
    if (ai) {
      try {
        const categoryListStr = activeCategories.map((c, idx) => `${idx + 1}. "${c}"`).join('\n');
        const prompt = `Anda adalah asisten pencatat keuangan Indonesia yang sangat ahli dalam mengenali gaya bahasa santai dan informal sehari-hari.
Tugas Anda: Ekstrak setiap item pengeluaran dari kalimat pengguna ke dalam daftar terstruktur.

Kalimat pengguna: "${text}"
Tanggal hari ini sebagai acuan: ${todayDate}

Panduan Konversi Satuan & Angka Indonesia:
- "rb" atau "k" atau "ribu" = dikalikan 1.000 (contoh: "25rb" -> 25000, "50k" -> 50000, "150 ribu" -> 150000)
- "jt" atau "juta" = dikalikan 1.000.000 (contoh: "1.5jt" -> 1500000, "2jt" -> 2000000)
- Bahasa slang/sebutan: "goceng" = 5000, "ceban" = 10000, "noceng" = 2000, "gocap" = 50000, "cepek" = 100000
- Format angka biasa: "30.000" -> 30000, "10000" -> 10000

Panduan Kategori (pilih persis satu dari kategori yang tersedia berikut):
${categoryListStr}

Keterangan:
- Buat nama keterangan singkat, jelas, dan rapi dengan huruf kapital di awal (contoh: "Kopi", "Bensin", "Makan siang").
- Hilangkan kata-kata pengantar seperti "tadi beli", "habis", "buat bayar", dll.

Tanggal:
- Default adalah "${todayDate}". Jika teks menyatakan "kemarin", sesuaikan mundur 1 hari. Jika menyatakan tanggal spesifik, gunakan format YYYY-MM-DD.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      tanggal: {
                        type: Type.STRING,
                        description: 'Format YYYY-MM-DD',
                      },
                      kategori: {
                        type: Type.STRING,
                        description: `Pilih persis satu dari: ${activeCategories.join(', ')}`,
                      },
                      keterangan: {
                        type: Type.STRING,
                        description: 'Nama pengeluaran yang rapi',
                      },
                      jumlah: {
                        type: Type.INTEGER,
                        description: 'Nominal dalam Rupiah (integer positif)',
                      },
                    },
                    required: ['tanggal', 'kategori', 'keterangan', 'jumlah'],
                  },
                },
              },
              required: ['items'],
            },
          },
        });

        const rawJson = response.text?.trim();
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (Array.isArray(parsed.items) && parsed.items.length > 0) {
            res.json({
              success: true,
              items: parsed.items,
              rawText: text,
              source: 'gemini',
            });
            return;
          }
        }
      } catch (geminiError) {
        console.warn('Gemini extraction error, falling back to heuristic parser:', geminiError);
      }
    }

    // Fallback parser if Gemini is unavailable or parsing returned empty
    const fallbackItems = parseExpensesHeuristically(text, todayDate, activeCategories);
    res.json({
      success: fallbackItems.length > 0,
      items: fallbackItems,
      rawText: text,
      source: 'heuristic',
      note: ai ? undefined : 'Menggunakan mesin ekstraksi aturan lokal.',
    });
  } catch (error: any) {
    console.error('Server error in /api/extract-expenses:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Terjadi kesalahan saat mengekstrak teks.',
      items: [],
      rawText: req.body?.text || '',
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    timestamp: new Date().toISOString(),
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
