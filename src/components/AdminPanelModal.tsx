import React, { useState } from 'react';
import {
  ShieldAlert,
  KeyRound,
  Download,
  Upload,
  Users,
  CheckCircle2,
  AlertTriangle,
  X,
  FileJson,
  ShieldCheck,
  RefreshCw,
  Tag,
  Plus,
  Trash2,
  Sparkles,
  Info,
} from 'lucide-react';
import { CategoryDefinition, ExpenseItem, StoredUserAccount, User } from '../types';
import { getStoredAccounts, adminResetUserPassword } from '../utils/auth';
import {
  getStoredCategories,
  adminAddCategory,
  adminDeleteCategory,
  adminResetCategories,
  CATEGORY_COLOR_PRESETS,
} from '../utils/categories';
import { formatDateIndonesian, formatRupiah, getTodayDateString } from '../utils/formatters';
import { ConfirmAlertModal } from './ConfirmAlertModal';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  expenses: ExpenseItem[];
  initialTab?: 'reset-password' | 'backup-restore' | 'categories';
  targetUserId?: string;
  onRestoreData: (expenses: ExpenseItem[], users?: StoredUserAccount[]) => void;
  onShowToast: (
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
    title?: string,
    category?: 'tambah' | 'delete' | 'general'
  ) => void;
  onCategoriesUpdated?: () => void;
  theme?: 'dark' | 'light';
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  expenses,
  initialTab = 'reset-password',
  targetUserId,
  onRestoreData,
  onShowToast,
  onCategoriesUpdated,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'reset-password' | 'backup-restore' | 'categories'>(
    initialTab
  );
  const [accounts, setAccounts] = useState<StoredUserAccount[]>(() => getStoredAccounts());
  const [categories, setCategories] = useState<CategoryDefinition[]>(() => getStoredCategories());

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('indigo');
  const [newCatDescription, setNewCatDescription] = useState('');
  const [categoryActionMessage, setCategoryActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryDefinition | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Sync activeTab when initialTab or isOpen changes
  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  // Refresh categories and accounts when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setCategories(getStoredCategories());
      setAccounts(getStoredAccounts());
      if (targetUserId) {
        setSelectedUserId(targetUserId);
      }
    }
  }, [isOpen, targetUserId]);

  const refreshCategories = () => {
    const updated = getStoredCategories();
    setCategories(updated);
    if (onCategoriesUpdated) {
      onCategoriesUpdated();
    }
  };

  // Reset Password State
  const [selectedUserId, setSelectedUserId] = useState<string>(targetUserId || '');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  // Backup / Restore State
  const [restoreJsonInput, setRestoreJsonInput] = useState('');
  const [restoreError, setRestoreError] = useState('');

  if (!isOpen) return null;

  const handleAdminResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSuccess('');

    if (!selectedUserId) {
      onShowToast('warning', 'Pilih akun pengguna yang ingin direset.');
      return;
    }

    if (!newPassword || newPassword.length < 5) {
      onShowToast('warning', 'Kata sandi baru minimal 5 karakter.');
      return;
    }

    const res = adminResetUserPassword(selectedUserId, newPassword);
    if (res.success) {
      const targetUser = accounts.find((a) => a.id === selectedUserId);
      setResetSuccess(`Kata sandi akun ${targetUser?.name || ''} berhasil diperbarui!`);
      onShowToast(
        'success',
        `Password untuk ${targetUser?.email} telah berhasil diganti.`,
        'Reset Berhasil'
      );
      setNewPassword('');
    } else {
      onShowToast('error', res.error || 'Gagal mengubah kata sandi');
    }
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryActionMessage(null);

    const res = adminAddCategory(
      newCatName,
      currentUser.email,
      newCatColor,
      newCatDescription
    );

    if (res.success) {
      setCategoryActionMessage({ type: 'success', text: res.message });
      setNewCatName('');
      setNewCatDescription('');
      refreshCategories();
      onShowToast('success', res.message, 'Kategori Berhasil Ditambahkan', 'tambah');
    } else {
      setCategoryActionMessage({ type: 'error', text: res.message });
      onShowToast('error', res.message, 'Gagal Tambah Kategori');
    }
  };

  const handleDeleteCategoryClick = (cat: CategoryDefinition) => {
    setCategoryToDelete(cat);
  };

  const confirmDeleteCategory = () => {
    if (!categoryToDelete) return;
    const cat = categoryToDelete;
    const res = adminDeleteCategory(cat.id);
    if (res.success) {
      setCategoryActionMessage({ type: 'success', text: res.message });
      refreshCategories();
      onShowToast('success', res.message, 'Kategori Dihapus', 'delete');
    } else {
      setCategoryActionMessage({ type: 'error', text: res.message });
      onShowToast('error', res.message, 'Gagal Menghapus Kategori');
    }
    setCategoryToDelete(null);
  };

  const handleResetCategoriesClick = () => {
    setIsResetConfirmOpen(true);
  };

  const confirmResetCategories = () => {
    const res = adminResetCategories();
    refreshCategories();
    setCategoryActionMessage({ type: 'success', text: res.message });
    onShowToast('info', 'Daftar kategori berhasil direset ke standar sistem.');
    setIsResetConfirmOpen(false);
  };

  const handleExportBackup = () => {
    try {
      const currentAccounts = accounts.map((acc) => ({
        id: acc.id,
        name: acc.name,
        email: acc.email,
        role: acc.role,
        createdAt: acc.createdAt,
        lastLogin: acc.lastLogin,
        passwordHash: acc.passwordHash,
      }));

      const backupPayload = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        exportedBy: {
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
        },
        totalNominal: expenses.reduce((s, it) => s + it.jumlah, 0),
        itemCount: expenses.length,
        categories: categories,
        expenses: expenses,
        users: currentAccounts,
      };

      const jsonStr = JSON.stringify(backupPayload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup-catat-pengeluaran-${getTodayDateString()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      onShowToast(
        'success',
        `File cadangan backup berhasil diunduh (${expenses.length} data pengeluaran).`,
        'Backup Berhasil'
      );
    } catch (err) {
      console.error('Backup error:', err);
      onShowToast('error', 'Gagal membuat file backup database.');
    }
  };

  const processRestoreJson = (content: string) => {
    setRestoreError('');
    try {
      const parsed = JSON.parse(content);

      let restoredExpenses: ExpenseItem[] = [];
      if (Array.isArray(parsed)) {
        restoredExpenses = parsed;
      } else if (parsed && Array.isArray(parsed.expenses)) {
        restoredExpenses = parsed.expenses;
      } else {
        setRestoreError(
          'Format data backup tidak valid. Harus berupa JSON array atau objek berisikan properti "expenses".'
        );
        return;
      }

      // Validate structure
      const valid = restoredExpenses.every(
        (it: any) => it.kategori && it.keterangan && typeof it.jumlah === 'number'
      );

      if (!valid && restoredExpenses.length > 0) {
        setRestoreError(
          'Beberapa item pengeluaran dalam data backup tidak memiliki kolom yang lengkap.'
        );
        return;
      }

      let restoredUsers: StoredUserAccount[] | undefined = undefined;
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        restoredUsers = parsed.users;
      }

      onRestoreData(restoredExpenses, restoredUsers);
      onShowToast(
        'success',
        `Data berhasil dipulihkan (${restoredExpenses.length} catatan pengeluaran).`,
        'Restore Berhasil'
      );
      setRestoreJsonInput('');
      onClose();
    } catch (e: any) {
      setRestoreError('Format file JSON rusak atau tidak terbaca: ' + e.message);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        processRestoreJson(content);
      }
    };
    reader.onerror = () => {
      setRestoreError('Gagal membaca file backup.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`border rounded-3xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isDark ? 'border-[#1E352D] bg-[#091310]/80' : 'border-[#E2E8F0] bg-[#F8FAFC]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
              isDark
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                : 'bg-amber-50 border-amber-200 text-amber-600'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-sm sm:text-base font-bold flex items-center gap-2 flex-wrap ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Panel Administrator
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold font-mono ${
                  isDark
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}>
                  Hak Akses Penuh
                </span>
              </h3>
              <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Kelola kategori pengeluaran untuk user, reset password, dan backup &amp; restore database
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]' : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-200/70'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab navigation */}
        <div
          className={`flex border-b px-6 pt-3 gap-2 overflow-x-auto ${
            isDark ? 'border-[#1E352D] bg-[#091310]/45' : 'border-[#E2E8F0] bg-[#F8FAFC]/70'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'categories'
                ? isDark
                  ? 'border-[#10B981] text-[#34D399] bg-[#111E1A] font-bold'
                  : 'border-[#2563EB] text-[#2563EB] bg-white font-bold'
                : isDark
                ? 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Kelola Kategori User</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reset-password')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'reset-password'
                ? isDark
                  ? 'border-[#10B981] text-[#34D399] bg-[#111E1A] font-bold'
                  : 'border-[#2563EB] text-[#2563EB] bg-white font-bold'
                : isDark
                ? 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Reset Password Pengguna</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup-restore')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'backup-restore'
                ? isDark
                  ? 'border-[#10B981] text-[#34D399] bg-[#111E1A] font-bold'
                  : 'border-[#2563EB] text-[#2563EB] bg-white font-bold'
                : isDark
                ? 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Backup &amp; Restore</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: KELOLA KATEGORI */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* Banner Info */}
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  isDark
                    ? 'bg-[#10B981]/10 border-[#10B981]/25 text-[#F8FAFC]'
                    : 'bg-blue-50/75 border-blue-200 text-[#0F172A]'
                }`}
              >
                <Info className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <div className="space-y-1">
                  <h4 className={`text-xs sm:text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    Kategori Pengeluaran untuk Seluruh Pengguna
                  </h4>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                    Setiap kategori yang ditambahkan oleh Admin di sini akan <strong>otomatis langsung tersedia</strong> bagi pengguna saat mencatat pengeluaran manual, memfilter tabel transaksi, dan saat sistem AI mengekstrak kalimat percakapan.
                  </p>
                </div>
              </div>

              {categoryActionMessage && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 animate-in fade-in duration-150 ${
                    categoryActionMessage.type === 'success'
                      ? isDark
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : isDark
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {categoryActionMessage.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                    <span>{categoryActionMessage.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCategoryActionMessage(null)}
                    className={isDark ? 'text-[#94A3B8] hover:text-[#F8FAFC]' : 'text-[#64748B] hover:text-[#0F172A]'}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Form Tambah Kategori Baru */}
              <div
                className={`p-5 rounded-2xl border space-y-4 ${
                  isDark
                    ? 'bg-[#091310]/85 border-[#1E352D]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className={`flex items-center gap-2 text-xs sm:text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  <Plus className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                  <span>Tambah Kategori Baru untuk User</span>
                </div>

                <form onSubmit={handleAddCategorySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                        Nama Kategori <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Investasi, Sedekah, Cicilan, dll"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        required
                        className={`w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-colors ${
                          isDark
                            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                            : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                        Pilihan Warna Aksen Label
                      </label>
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {CATEGORY_COLOR_PRESETS.map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setNewCatColor(col.id)}
                            className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                              newCatColor === col.id
                                ? isDark
                                  ? 'ring-2 ring-[#10B981] scale-110 shadow-xs'
                                  : 'ring-2 ring-[#2563EB] scale-110 shadow-xs'
                                : 'opacity-70 hover:opacity-100'
                            } ${col.dot}`}
                            title={col.label}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      Keterangan / Contoh Kata Kunci AI (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: reksadana, saham, emas, obligasi (membantu AI mendeteksi kategori)"
                      value={newCatDescription}
                      onChange={(e) => setNewCatDescription(e.target.value)}
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-colors ${
                        isDark
                          ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                          : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15'
                      }`}
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className={`min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0 ${
                        isDark ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]' : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Simpan Kategori Baru</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Daftar Kategori Aktif */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    Daftar Seluruh Kategori Aktif ({categories.length})
                  </div>
                  <button
                    type="button"
                    onClick={handleResetCategoriesClick}
                    className={`text-[11px] transition-colors flex items-center gap-1 cursor-pointer font-medium ${
                      isDark ? 'text-[#94A3B8] hover:text-rose-400' : 'text-[#64748B] hover:text-rose-600'
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset ke Kategori Bawaan</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {categories.map((cat) => {
                    const preset =
                      CATEGORY_COLOR_PRESETS.find((c) => c.id === cat.color) ||
                      CATEGORY_COLOR_PRESETS[0];

                    return (
                      <div
                        key={cat.id}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                          isDark
                            ? 'bg-[#091310]/80 border-[#1E352D] hover:border-[#10B981]/45'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#2563EB]/35'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={`w-3 h-3 rounded-full mt-1 shrink-0 ${preset.dot}`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs font-bold truncate ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                                {cat.name}
                              </span>
                              {cat.isDefault ? (
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                  isDark
                                    ? 'bg-[#111E1A] text-[#94A3B8] border-[#1E352D]'
                                    : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'
                                }`}>
                                  Bawaan Sistem
                                </span>
                              ) : (
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                  isDark
                                    ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30'
                                    : 'bg-blue-50 text-[#2563EB] border-blue-200'
                                }`}>
                                  Kategori Admin
                                </span>
                              )}
                            </div>
                            {cat.description && (
                              <p className={`text-[11px] truncate mt-0.5 font-normal ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                                {cat.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategoryClick(cat)}
                            className={`p-1.5 sm:p-2 rounded-xl transition-colors shrink-0 cursor-pointer ${
                              isDark
                                ? 'text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/15 active:scale-95'
                                : 'text-[#64748B] hover:text-rose-600 hover:bg-rose-100/70 active:scale-95'
                            }`}
                            title={`Hapus kategori "${cat.name}"`}
                            aria-label={`Hapus kategori ${cat.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RESET PASSWORD PENGGUNA */}
          {activeTab === 'reset-password' && (
            <div className="space-y-5">
              <div
                className={`p-5 rounded-2xl border space-y-4 ${
                  isDark
                    ? 'bg-[#091310]/85 border-[#1E352D]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className={`flex items-center gap-2 text-xs sm:text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  <KeyRound className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                  <span>Ubah / Reset Kata Sandi Akun Tertentu</span>
                </div>

                {resetSuccess && (
                  <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    isDark
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}>
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span>{resetSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleAdminResetPassword} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                        Pilih Akun Pengguna
                      </label>
                      <select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        className={`w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-colors ${
                          isDark
                            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                            : 'bg-white border-[#E2E8F0] text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15'
                        }`}
                        required
                      >
                        <option value="" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>-- Pilih Akun --</option>
                        {accounts.map((acc) => (
                          <option key={acc.id} value={acc.id} className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                            {acc.name} ({acc.email}) - {acc.role.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                        Kata Sandi Baru
                      </label>
                      <input
                        type="text"
                        placeholder="Masukkan password baru"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={`w-full border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-colors ${
                          isDark
                            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                            : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15'
                        }`}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className={`min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0 ${
                        isDark ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]' : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                      }`}
                    >
                      Perbarui Kata Sandi Akun
                    </button>
                  </div>
                </form>
              </div>

              {/* Daftar Akun */}
              <div className="space-y-2">
                <div className={`text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  <span className="flex items-center gap-1.5">
                    <Users className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                    Daftar Akun Pengguna Terdaftar ({accounts.length})
                  </span>
                </div>

                <div
                  className={`border rounded-2xl overflow-hidden ${
                    isDark ? 'bg-[#091310]/85 border-[#1E352D]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className={`divide-y max-h-56 overflow-y-auto ${isDark ? 'divide-[#1E352D]' : 'divide-[#E2E8F0]'}`}>
                    {accounts.map((acc) => (
                      <div
                        key={acc.id}
                        className={`p-3.5 flex items-center justify-between text-xs transition-colors ${
                          isDark ? 'hover:bg-[#111E1A]/80' : 'hover:bg-white'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className={`font-semibold flex items-center gap-2 ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                            <span>{acc.name}</span>
                            <span
                              className={`text-[9px] px-2 py-0.5 rounded-full font-mono uppercase font-bold border ${
                                acc.role === 'admin'
                                  ? isDark ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-amber-50 text-amber-800 border-amber-200'
                                  : isDark ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30' : 'bg-blue-50 text-[#2563EB] border-blue-200'
                              }`}
                            >
                              {acc.role}
                            </span>
                          </div>
                          <div className={`text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>{acc.email}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserId(acc.id);
                            setNewPassword('123456');
                          }}
                          className={`min-h-[32px] px-3 py-1 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer border whitespace-nowrap shrink-0 ${
                            isDark
                              ? 'bg-[#111E1A] text-[#F8FAFC] border-[#1E352D] hover:bg-[#1E352D]'
                              : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-slate-100'
                          }`}
                        >
                          Pilih Cepat
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BACKUP & RESTORE */}
          {activeTab === 'backup-restore' && (
            <div className="space-y-5">
              <div
                className={`p-5 rounded-2xl border space-y-3 ${
                  isDark
                    ? 'bg-[#091310]/85 border-[#1E352D]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className={`text-xs sm:text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>Unduh Cadangan Database</h4>
                    <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                      Simpan file JSON yang mencakup seluruh riwayat pengeluaran, kategori, dan akun pengguna.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
                      isDark ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]' : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON Backup</span>
                  </button>
                </div>
              </div>

              <div
                className={`p-5 rounded-2xl border space-y-3 ${
                  isDark
                    ? 'bg-[#091310]/85 border-[#1E352D]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <h4 className={`text-xs sm:text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>Pulihkan Data (Restore)</h4>
                <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                  Unggah file JSON cadangan untuk memulihkan transaksi dan akun ke dalam aplikasi.
                </p>

                {restoreError && (
                  <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    isDark
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}>
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{restoreError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      Opsi 1: Unggah File JSON Backup
                    </label>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className={`block w-full text-xs cursor-pointer file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold ${
                        isDark
                          ? 'text-[#94A3B8] file:bg-[#10B981] hover:file:bg-[#059669] file:text-[#041F15]'
                          : 'text-[#64748B] file:bg-[#2563EB] hover:file:bg-[#1D4ED8] file:text-white'
                      }`}
                    />
                  </div>

                  <div className={`border-t pt-3.5 space-y-2 ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
                    <label className={`block text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      Opsi 2: Tempel Teks JSON Backup
                    </label>
                    <textarea
                      rows={3}
                      placeholder='Tempel konten JSON backup di sini {"expenses": [...], "users": [...]}'
                      value={restoreJsonInput}
                      onChange={(e) => setRestoreJsonInput(e.target.value)}
                      className={`w-full border rounded-xl p-3 text-xs font-mono focus:outline-none transition-colors ${
                        isDark
                          ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                          : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15'
                      }`}
                    />
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => processRestoreJson(restoreJsonInput)}
                        disabled={!restoreJsonInput.trim()}
                        className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                          isDark ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]' : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        }`}
                      >
                        <Upload className="w-4 h-4" />
                        <span>Proses Restore Teks</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Delete Confirmation Modal */}
      <ConfirmAlertModal
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={confirmDeleteCategory}
        title={`Hapus Kategori "${categoryToDelete?.name || ''}"?`}
        message={`Kategori "${categoryToDelete?.name || ''}" akan dihapus dari daftar pilihan sistem untuk seluruh pengguna. Transaksi dan data pengeluaran yang telah tersimpan tetap aman.`}
        confirmLabel="Ya, Hapus Kategori"
        cancelLabel="Batal"
        type="danger"
        theme={theme}
      />

      {/* Reset Categories Confirmation Modal */}
      <ConfirmAlertModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={confirmResetCategories}
        title="Reset ke Kategori Bawaan?"
        message="Daftar kategori akan dikembalikan ke 8 kategori standar sistem. Anda dapat menambah kategori baru lagi kapan saja."
        confirmLabel="Ya, Reset Sekarang"
        cancelLabel="Batal"
        type="warning"
        theme={theme}
      />
    </div>
  );
};
