import React, { useState } from 'react';
import { Copy, Check, Download, Code2, Sparkles } from 'lucide-react';
import { ExpenseItem } from '../types';

interface JsonViewerProps {
  items: ExpenseItem[];
  theme?: 'dark' | 'light';
}

export const JsonViewer: React.FC<JsonViewerProps> = ({ items, theme = 'dark' }) => {
  const isDark = theme === 'dark';
  const [copied, setCopied] = useState(false);

  const cleanJsonData = items.map((item) => ({
    tanggal: item.tanggal,
    kategori: item.kategori,
    keterangan: item.keterangan,
    jumlah: item.jumlah,
  }));

  const totalPengeluaran = items.reduce((acc, curr) => acc + curr.jumlah, 0);

  const fullPayload = {
    metadata: {
      totalItem: items.length,
      totalPengeluaran: totalPengeluaran,
      mataUang: 'IDR',
      diekskporPada: new Date().toISOString(),
    },
    pengeluaran: cleanJsonData,
  };

  const jsonString = JSON.stringify(fullPayload, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pengeluaran-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
        isDark
          ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
          : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
      }`}
    >
      {/* JSON Viewer Header */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b transition-colors duration-300 ${
          isDark
            ? 'bg-[#091310]/70 border-[#1E352D]'
            : 'bg-[#F8FAFC] border-[#E2E8F0]'
        }`}
      >
        <div className="flex items-center gap-2">
          <Code2 className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
          <span className={`text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            Format JSON Terstruktur
          </span>
          <span className={`text-[11px] font-mono tabular-nums ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
            · {items.length} records
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-copy-json"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#111E1A] hover:bg-[#1E352D] text-[#F8FAFC] border-[#1E352D]'
                : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500 font-bold">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className={`w-3.5 h-3.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`} />
                <span>Salin JSON</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-download-json-view"
            onClick={handleDownload}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh .json</span>
          </button>
        </div>
      </div>

      {/* JSON Body */}
      <div
        className={`p-4 font-mono text-xs overflow-x-auto max-h-[480px] transition-colors duration-300 ${
          isDark ? 'bg-[#091310] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
        }`}
      >
        {items.length === 0 ? (
          <div className={`italic py-8 text-center font-sans ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
            Belum ada item pengeluaran untuk ditampilkan dalam format JSON.
          </div>
        ) : (
          <pre className={`leading-relaxed whitespace-pre-wrap ${isDark ? 'text-emerald-300' : 'text-[#0F172A]'}`}>
            {jsonString}
          </pre>
        )}
      </div>

      {/* Footer info */}
      <div
        className={`px-4 py-2.5 border-t text-[11px] flex items-center justify-between transition-colors duration-300 ${
          isDark
            ? 'bg-[#091310]/60 border-[#1E352D] text-[#94A3B8]'
            : 'bg-white border-[#E2E8F0] text-[#64748B]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className={`w-3 h-3 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
          Format JSON siap diintegrasikan dengan API, database, atau spreadsheet.
        </span>
        <span className="font-mono">
          utf-8 · application/json
        </span>
      </div>
    </div>
  );
};
