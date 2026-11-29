import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Plus, Calendar } from 'lucide-react';
import { ExpenseItem, ExpenseCategory } from '../types';
import { getTodayDateString, formatDateIndonesian } from '../utils/formatters';
import { getStoredCategories } from '../utils/categories';

interface EditExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Partial<ExpenseItem> & { id?: string }) => void;
  initialData?: ExpenseItem | null;
  categories?: string[];
  theme?: 'dark' | 'light';
}

export const EditExpenseModal: React.FC<EditExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  categories: customCategories,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const activeCategories =
    customCategories && customCategories.length > 0
      ? customCategories
      : getStoredCategories().map((c) => c.name);

  const [tanggal, setTanggal] = useState(getTodayDateString());
  const [kategori, setKategori] = useState<ExpenseCategory>(
    () => activeCategories[0] || 'Makanan & Minuman'
  );
  const [keterangan, setKeterangan] = useState('');
  const [jumlah, setJumlah] = useState('');
  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setTanggal(initialData.tanggal || getTodayDateString());
      setKategori(initialData.kategori || 'Makanan & Minuman');
      setKeterangan(initialData.keterangan || '');
      setJumlah(initialData.jumlah ? String(initialData.jumlah) : '');
    } else {
      setTanggal(getTodayDateString());
      setKategori('Makanan & Minuman');
      setKeterangan('');
      setJumlah('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const getPastDateString = (daysAgo: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const handleOpenCalendar = () => {
    try {
      dateInputRef.current?.showPicker?.();
    } catch {
      dateInputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseInt(jumlah.replace(/\D/g, ''), 10);
    if (!keterangan.trim() || isNaN(cleanAmount) || cleanAmount <= 0) return;

    onSave({
      id: initialData?.id,
      tanggal,
      kategori,
      keterangan: keterangan.trim(),
      jumlah: cleanAmount,
    });
    onClose();
  };

  const categories = activeCategories;

  const inputClass = isDark
    ? 'w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-all bg-[#091310] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/25'
    : 'w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-all bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transition-all duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b transition-colors duration-300 ${
            isDark ? 'border-[#1E352D] bg-[#091310]/60' : 'border-[#E2E8F0] bg-[#F8FAFC]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                isDark
                  ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30'
                  : 'bg-blue-50 text-[#2563EB] border-blue-200'
              }`}
            >
              {initialData ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <h3 className={`text-sm sm:text-base font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
              {initialData ? 'Edit Pengeluaran' : 'Tambah Pengeluaran Manual'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark
                ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Tanggal */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Tanggal Pengeluaran
              </label>
              <span className={`text-[11px] font-medium ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>
                {tanggal ? formatDateIndonesian(tanggal) : ''}
              </span>
            </div>

            <div className="relative flex items-center">
              <input
                ref={dateInputRef}
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                onClick={handleOpenCalendar}
                required
                style={{ colorScheme: isDark ? 'dark' : 'light' }}
                className={`${inputClass} pr-10 cursor-pointer`}
              />
              <button
                type="button"
                onClick={handleOpenCalendar}
                className={`absolute right-2.5 p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isDark ? 'text-[#34D399] hover:text-[#10B981]' : 'text-[#2563EB] hover:text-[#1D4ED8]'
                }`}
                title="Buka Kalender Pemilih Tanggal"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>

            {/* Tombol Pilihan Tanggal Cepat */}
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              <span className={`text-[10px] font-medium mr-0.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Pilihan Cepat:
              </span>
              {[
                { label: 'Hari Ini', value: getTodayDateString() },
                { label: 'Kemarin', value: getPastDateString(1) },
                { label: '2 Hari Lalu', value: getPastDateString(2) },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setTanggal(opt.value)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                    tanggal === opt.value
                      ? isDark
                        ? 'bg-[#10B981]/20 text-[#34D399] border-[#10B981]/40'
                        : 'bg-blue-50 text-[#2563EB] border-blue-200'
                      : isDark
                      ? 'bg-[#091310] text-[#94A3B8] border-[#1E352D] hover:text-[#F8FAFC]'
                      : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Kategori */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
              Kategori
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value as ExpenseCategory)}
              className={inputClass}
            >
              {categories.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                  className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}
                >
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Keterangan */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
              Keterangan
            </label>
            <input
              type="text"
              placeholder="Contoh: Kopi susu, Bensin motor, dll"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          {/* Nominal */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
              Jumlah Pengeluaran (Rupiah)
            </label>
            <div className="relative">
              <span
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold ${
                  isDark ? 'text-[#34D399]' : 'text-[#2563EB]'
                }`}
              >
                Rp
              </span>
              <input
                type="number"
                placeholder="25000"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                required
                min="1"
                className={`${inputClass} pl-10 font-mono tabular-nums`}
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className={`flex items-center justify-end gap-2.5 pt-4 border-t ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#091310] border-[#1E352D] hover:bg-[#1E352D]'
                  : 'text-[#64748B] hover:text-[#0F172A] bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100'
              }`}
            >
              Batal
            </button>
            <button
              type="submit"
              className={`min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer active:scale-[0.98] ${
                isDark
                  ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
              }`}
            >
              {initialData ? 'Simpan Perubahan' : 'Tambah Pengeluaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
