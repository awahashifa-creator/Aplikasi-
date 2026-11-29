import React, { useState } from 'react';
import {
  Download,
  Upload,
  Database,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  X,
  Info,
  Layers,
} from 'lucide-react';
import { CategoryDefinition, ExpenseItem, StoredUserAccount, User } from '../types';
import { downloadSystemBackup, validateAndParseBackup } from '../utils/backup';
import { formatRupiah } from '../utils/formatters';

interface UserBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  expenses: ExpenseItem[];
  categories: CategoryDefinition[];
  onRestoreData: (expenses: ExpenseItem[], users?: StoredUserAccount[]) => void;
  onShowToast: (
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
    title?: string,
    category?: 'tambah' | 'delete' | 'general'
  ) => void;
  theme?: 'dark' | 'light';
}

export const UserBackupModal: React.FC<UserBackupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  expenses,
  categories,
  onRestoreData,
  onShowToast,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'backup' | 'restore'>('backup');
  const [restoreJsonInput, setRestoreJsonInput] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const userExpenses =
    currentUser.role === 'admin'
      ? expenses
      : expenses.filter((it) => it.userId === currentUser.id || !it.userId);

  const totalNominal = userExpenses.reduce((sum, item) => sum + item.jumlah, 0);

  const handleExportBackup = () => {
    try {
      const res = downloadSystemBackup(currentUser, expenses, categories);
      onShowToast(
        'success',
        `File cadangan JSON berhasil diunduh (${res.itemCount} data pengeluaran, ${formatRupiah(
          res.totalNominal
        )}).`,
        'Backup Berhasil Diunduh'
      );
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err: any) {
      onShowToast('error', 'Gagal mengekspor file backup data: ' + err.message);
    }
  };

  const handleProcessRestore = (content: string) => {
    setRestoreError('');
    try {
      const result = validateAndParseBackup(content);

      if (result.expenses.length === 0) {
        setRestoreError('File backup tidak memiliki catatan pengeluaran.');
        return;
      }

      onRestoreData(result.expenses, result.users);
      onShowToast(
        'success',
        `Berhasil memulihkan ${result.expenses.length} catatan pengeluaran ke sistem!`,
        'Restore Berhasil'
      );
      setRestoreJsonInput('');
      onClose();
    } catch (err: any) {
      setRestoreError('Format file backup tidak valid: ' + (err.message || 'Periksa file JSON Anda'));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        handleProcessRestore(content);
      }
    };
    reader.onerror = () => {
      setRestoreError('Gagal membaca berkas file yang diunggah.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const primaryBtnClass = isDark
    ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]'
    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`border rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh] transition-colors duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 sm:p-6 border-b flex items-center justify-between ${
            isDark ? 'border-[#1E352D] bg-[#091310]/60' : 'border-[#E2E8F0] bg-[#F8FAFC]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                  : 'bg-blue-50 border-blue-200 text-[#2563EB]'
              }`}
            >
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base sm:text-lg font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Backup &amp; Pulihkan Sistem
              </h3>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Amankan data catatan pengeluaran Anda ke file JSON offline atau pulihkan kapan saja.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isDark
                ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className={`px-6 pt-4 border-b ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'backup'
                  ? isDark
                    ? 'border-[#10B981] text-[#34D399]'
                    : 'border-[#2563EB] text-[#2563EB]'
                  : isDark
                  ? 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Cadangkan Data (Backup JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('restore')}
              className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'restore'
                  ? isDark
                    ? 'border-[#10B981] text-[#34D399]'
                    : 'border-[#2563EB] text-[#2563EB]'
                  : isDark
                  ? 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Pulihkan Data (Restore)</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: BACKUP */}
          {activeTab === 'backup' && (
            <div className="space-y-5">
              {/* Summary card */}
              <div
                className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-[#091310]/60 border-[#1E352D]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className={`text-xs font-bold mb-3 flex items-center gap-1.5 ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  <Layers className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                  <span>Ringkasan Data yang Akan Dicadangkan</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#111E1A] border-[#1E352D]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className={`text-[10px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Transaksi</div>
                    <div className={`text-base sm:text-lg font-bold font-mono tabular-nums ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      {userExpenses.length} <span className="text-xs font-normal">item</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#111E1A] border-[#1E352D]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className={`text-[10px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Pengeluaran</div>
                    <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-rose-500">
                      {formatRupiah(totalNominal)}
                    </div>
                  </div>
                  <div className={`p-3 rounded-xl border col-span-2 sm:col-span-1 ${isDark ? 'bg-[#111E1A] border-[#1E352D]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className={`text-[10px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Pemilik Akun</div>
                    <div className={`text-xs font-bold truncate ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      {currentUser.name}
                    </div>
                    <div className={`text-[10px] font-mono truncate ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                      {currentUser.email}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Banner */}
              <div
                className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  isDark
                    ? 'bg-[#091310]/80 border-[#1E352D]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="space-y-1 text-center sm:text-left">
                  <div className={`text-sm font-bold flex items-center justify-center sm:justify-start gap-1.5 ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    <FileJson className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                    <span>Download File Cadangan JSON</span>
                  </div>
                  <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                    Simpan salinan database ke perangkat lokal Anda. Berkas ini dapat dipulihkan kapan saja.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportBackup}
                  className={`w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0 ${primaryBtnClass}`}
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Backup Sekarang</span>
                </button>
              </div>

              {isSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs flex items-center gap-2 font-medium animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>File backup JSON berhasil digenerate dan diunduh ke komputer Anda.</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: RESTORE */}
          {activeTab === 'restore' && (
            <div className="space-y-5">
              {restoreError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{restoreError}</span>
                </div>
              )}

              <div
                className={`p-5 rounded-2xl border space-y-4 ${
                  isDark ? 'bg-[#091310]/60 border-[#1E352D]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                {/* Option 1: File Upload */}
                <div className="space-y-2">
                  <label className={`block text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    Opsi 1: Unggah File Backup JSON (.json)
                  </label>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className={`block w-full text-xs cursor-pointer file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold ${
                      isDark
                        ? 'text-[#94A3B8] file:bg-[#10B981] hover:file:bg-[#059669] file:text-[#041F15]'
                        : 'text-[#64748B] file:bg-[#2563EB] hover:file:bg-[#1D4ED8] file:text-white'
                    }`}
                  />
                  <p className={`text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                    Pilih file JSON backup yang sebelumnya telah Anda unduh dari aplikasi ini.
                  </p>
                </div>

                {/* Option 2: Paste Raw JSON */}
                <div className={`border-t pt-4 space-y-2 ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
                  <label className={`block text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    Opsi 2: Tempel Teks Format JSON
                  </label>
                  <textarea
                    rows={4}
                    placeholder='Tempel konten backup di sini {"version": "1.2.0", "expenses": [...]}'
                    value={restoreJsonInput}
                    onChange={(e) => setRestoreJsonInput(e.target.value)}
                    className={`w-full border rounded-xl p-3 text-xs font-mono focus:outline-none transition-all ${
                      isDark
                        ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/25'
                        : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20'
                    }`}
                  />
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => handleProcessRestore(restoreJsonInput)}
                      disabled={!restoreJsonInput.trim()}
                      className={`min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm ${primaryBtnClass}`}
                    >
                      <Upload className="w-4 h-4" />
                      <span>Proses Restore Teks</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`p-4 sm:p-5 border-t flex items-center justify-between ${
            isDark ? 'border-[#1E352D] bg-[#091310]/60' : 'border-[#E2E8F0] bg-[#F8FAFC]'
          }`}
        >
          <div className={`flex items-center gap-1.5 text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
            <Info className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
            <span>Format JSON kompatibel dengan seluruh versi CatatPengeluaran.</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              isDark
                ? 'text-[#F8FAFC] bg-[#111E1A] border-[#1E352D] hover:bg-[#1E352D]'
                : 'text-[#0F172A] bg-white border-[#E2E8F0] hover:bg-slate-100'
            }`}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
