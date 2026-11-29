/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { ExpenseInput } from './components/ExpenseInput';
import { ExpenseTable } from './components/ExpenseTable';
import { JsonViewer } from './components/JsonViewer';
import { ExpenseSummary } from './components/ExpenseSummary';
import { EditExpenseModal } from './components/EditExpenseModal';
import { ConfirmAlertModal } from './components/ConfirmAlertModal';
import { ToastAlertContainer } from './components/ToastAlert';
import { AuthScreen } from './components/AuthScreen';
import { AdminPanelModal } from './components/AdminPanelModal';
import { UserResetPasswordModal } from './components/UserResetPasswordModal';
import { UserBackupModal } from './components/UserBackupModal';
import { VisualDashboard } from './components/VisualDashboard';
import { AdminUserDataView } from './components/AdminUserDataView';
import { InteractiveBackgroundCanvas } from './components/InteractiveBackgroundCanvas';
import { CategoryDefinition, ExpenseItem, ExpenseCategory, User, ToastMessage, StoredUserAccount } from './types';
import { getTodayDateString, formatRupiah, formatDateIndonesian } from './utils/formatters';
import { getCurrentUser, logoutUser, setCurrentUser as persistCurrentUser } from './utils/auth';
import { getStoredCategories } from './utils/categories';
import { exportExpensesToPdf } from './utils/pdfExport';
import { Table, Code2, Sparkles, CheckCircle2, ShieldAlert, KeyRound, RefreshCw, Tag, ShieldCheck } from 'lucide-react';

const STORAGE_KEY = 'catat_pengeluaran_items_v1';

const INITIAL_DEMO_ITEMS: ExpenseItem[] = [
  {
    id: 'demo-1',
    tanggal: getTodayDateString(),
    kategori: 'Makanan & Minuman',
    keterangan: 'Kopi',
    jumlah: 25000,
    rawInputSnippet: 'Tadi beli kopi 25rb',
    createdAt: new Date().toISOString(),
    userId: 'user-regular-1',
    userName: 'Budi Pratama',
    userEmail: 'user@catat.id',
  },
  {
    id: 'demo-2',
    tanggal: getTodayDateString(),
    kategori: 'Transportasi',
    keterangan: 'Bensin',
    jumlah: 50000,
    rawInputSnippet: 'bensin 50rb',
    createdAt: new Date().toISOString(),
    userId: 'user-regular-1',
    userName: 'Budi Pratama',
    userEmail: 'user@catat.id',
  },
  {
    id: 'demo-3',
    tanggal: getTodayDateString(),
    kategori: 'Makanan & Minuman',
    keterangan: 'Makan siang',
    jumlah: 30000,
    rawInputSnippet: 'dan makan siang 30rb',
    createdAt: new Date().toISOString(),
    userId: 'user-regular-1',
    userName: 'Budi Pratama',
    userEmail: 'user@catat.id',
  },
];

export default function App() {
  // Authentication state - Defaults to Budi Pratama so the user immediately sees the modern UI
  const [currentUser, setCurrentUserState] = useState<User | null>(() => {
    const existing = getCurrentUser();
    if (existing) return existing;
    const defaultUser: User = {
      id: 'user-regular-1',
      name: 'Budi Pratama',
      email: 'user@catat.id',
      username: 'budi',
      role: 'user',
      createdAt: '2026-01-15T00:00:00.000Z',
    };
    persistCurrentUser(defaultUser);
    return defaultUser;
  });

  const handleSwitchUser = (targetUser: User) => {
    setCurrentUserState(targetUser);
    persistCurrentUser(targetUser);
    showToast(
      'info',
      `Beralih akun ke: ${targetUser.name} (${targetUser.role.toUpperCase()})`,
      'Akun Dialihkan'
    );
  };

  // Expense items state
  const [items, setItems] = useState<ExpenseItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Normalize legacy items to have proper userId
          return parsed.map((item: any) => {
            if (!item.userId) {
              if (
                item.userEmail?.toLowerCase() === 'user@catat.id' ||
                item.userEmail?.toLowerCase() === 'user@example.com' ||
                item.userName?.includes('Budi')
              ) {
                return { ...item, userId: 'user-regular-1', userEmail: 'user@catat.id' };
              }
            }
            return item;
          });
        }
      }
    } catch (e) {
      console.error('Failed to load saved expenses:', e);
    }
    return INITIAL_DEMO_ITEMS;
  });

  // Separate and isolate expenses per user
  const currentUserExpenses = useMemo(() => {
    if (!currentUser) return [];

    return items.filter((item) => {
      // 1. Direct user ID match
      if (item.userId && item.userId === currentUser.id) {
        return true;
      }
      // 2. Direct email match
      if (
        item.userEmail &&
        currentUser.email &&
        item.userEmail.toLowerCase() === currentUser.email.toLowerCase()
      ) {
        return true;
      }
      // 3. Fallback for demo user Budi Pratama (user-regular-1)
      if (
        currentUser.id === 'user-regular-1' ||
        currentUser.email === 'user@catat.id' ||
        currentUser.email === 'user@example.com'
      ) {
        if (!item.userId || item.userId === 'user-regular-1' || item.userId === 'demo-user') {
          return true;
        }
      }
      return false;
    });
  }, [items, currentUser]);

  // UI Navigation states
  const [mainView, setMainView] = useState<'expenses' | 'dashboard'>('expenses');
  const [structuredSubView, setStructuredSubView] = useState<'table' | 'json'>('table');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Theme state: dark / light mode
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('catat_theme');
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {}
    return 'dark';
  });

  useEffect(() => {
    try {
      localStorage.setItem('catat_theme', theme);
    } catch {}
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Categories state (Admin adds categories, all users have access)
  const [categories, setCategories] = useState<CategoryDefinition[]>(() => getStoredCategories());

  useEffect(() => {
    const handleCategoriesChanged = () => {
      setCategories(getStoredCategories());
    };
    window.addEventListener('catat_categories_changed', handleCategoriesChanged);
    return () => {
      window.removeEventListener('catat_categories_changed', handleCategoriesChanged);
    };
  }, []);

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<'reset-password' | 'backup-restore' | 'categories'>('categories');
  const [adminTargetUserId, setAdminTargetUserId] = useState<string | undefined>(undefined);
  const [isUserResetModalOpen, setIsUserResetModalOpen] = useState(false);
  const [isUserBackupModalOpen, setIsUserBackupModalOpen] = useState(false);

  const handleOpenAdminPanel = (
    tab: 'reset-password' | 'backup-restore' | 'categories' = 'categories',
    userId?: string
  ) => {
    setAdminInitialTab(tab);
    setAdminTargetUserId(userId);
    setIsAdminPanelOpen(true);
  };

  // Toast Alerts system
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Confirmation Alert Dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    type?: 'danger' | 'warning' | 'info' | 'success' | 'tambah';
    singleButton?: boolean;
    details?: React.ReactNode;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const showToast = (
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
    title?: string,
    category?: 'tambah' | 'delete' | 'general',
    action?: { label: string; onClick: () => void }
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newToast: ToastMessage = {
      id,
      type,
      message,
      title,
      timestamp: Date.now(),
      category,
      action,
    };
    setToasts((prev) => [newToast, ...prev]);

    // Auto dismiss after 5.5 seconds (or 8 seconds if actionable)
    const timeoutDuration = action ? 8000 : 5500;
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, timeoutDuration);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync expenses to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save expenses to localStorage:', e);
    }
  }, [items]);

  // Auth handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUserState(user);
    showToast(
      'success',
      `Selamat datang, ${user.name}! Anda masuk sebagai peran ${user.role.toUpperCase()}.`,
      'Berhasil Masuk'
    );
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUserState(null);
    showToast('info', 'Anda telah keluar dari akun.', 'Sampai Jumpa');
  };

  // Extract casual text using server endpoint
  const handleExtract = async (text: string, date: string): Promise<boolean> => {
    setIsLoading(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/extract-expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          referenceDate: date,
          categories: categories.map((c) => c.name),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !Array.isArray(data.items) || data.items.length === 0) {
        const errMsg =
          data.error ||
          'Tidak berhasil menemukan nominal atau rincian pengeluaran dalam kalimat tersebut. Coba sebutkan nama dan jumlah (contoh: "kopi 25rb").';
        setStatusMessage({
          type: 'error',
          message: errMsg,
        });
        showToast('error', errMsg, 'Ekstraksi Gagal');
        return false;
      }

      // Convert extracted payload to ExpenseItem
      const newItems: ExpenseItem[] = data.items.map((item: any, index: number) => ({
        id: `exp-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 5)}`,
        tanggal: item.tanggal || date || getTodayDateString(),
        kategori: (item.kategori as ExpenseCategory) || 'Lainnya',
        keterangan: item.keterangan || 'Pengeluaran',
        jumlah: typeof item.jumlah === 'number' ? item.jumlah : parseInt(item.jumlah, 10) || 0,
        rawInputSnippet: text,
        createdAt: new Date().toISOString(),
        userId: currentUser?.id,
        userName: currentUser?.name,
        userEmail: currentUser?.email,
      }));

      setItems((prev) => [...newItems, ...prev]);

      const msg = `Berhasil mengekstrak ${newItems.length} item pengeluaran!`;
      setStatusMessage({
        type: 'success',
        message: msg,
      });

      // Trigger Alert Notification on Add
      const totalBaru = newItems.reduce((s, it) => s + it.jumlah, 0);
      showToast(
        'success',
        `Berhasil menambahkan ${newItems.length} catatan pengeluaran baru (${formatRupiah(totalBaru)})!`,
        'Pengeluaran Ditambahkan',
        'tambah'
      );

      // Trigger Alert Modal Popup on Add
      setConfirmDialog({
        isOpen: true,
        title: 'Pengeluaran Berhasil Ditambahkan!',
        message: `Sistem berhasil mengekstrak dan menambahkan ${newItems.length} transaksi pengeluaran baru.`,
        confirmLabel: 'OK, Mantap!',
        singleButton: true,
        type: 'success',
        details: (
          <div className="space-y-2 text-xs">
            <div className={`max-h-40 overflow-y-auto space-y-1.5 pr-1 divide-y ${theme === 'dark' ? 'divide-[#1E352D]' : 'divide-[#E2E8F0]'}`}>
              {newItems.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center pt-1.5">
                  <div>
                    <span className={`font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>{it.keterangan}</span>
                    <span className={`text-[10px] ml-1.5 ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>({it.kategori})</span>
                  </div>
                  <span className={`font-mono font-bold tabular-nums ${theme === 'dark' ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>{formatRupiah(it.jumlah)}</span>
                </div>
              ))}
            </div>
            <div className={`flex justify-between border-t pt-2 font-bold ${theme === 'dark' ? 'border-[#1E352D] text-[#F8FAFC]' : 'border-[#E2E8F0] text-[#0F172A]'}`}>
              <span>Total Pengeluaran Baru:</span>
              <span className={`font-mono text-sm tabular-nums ${theme === 'dark' ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>{formatRupiah(totalBaru)}</span>
            </div>
          </div>
        ),
        onConfirm: () => {},
      });

      // Clear success notification after 5 seconds
      setTimeout(() => {
        setStatusMessage((prev) => (prev?.type === 'success' ? null : prev));
      }, 5000);

      return true;
    } catch (err: any) {
      console.error('Extraction error:', err);
      const errMsg = 'Gagal menghubungi server ekstraksi. Silakan periksa koneksi atau coba lagi.';
      setStatusMessage({
        type: 'error',
        message: errMsg,
      });
      showToast('error', errMsg, 'Koneksi Terganggu');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Single delete request with confirmation alert modal & undo alert
  const handleDeleteItemRequest = (item: ExpenseItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Hapus Catatan Pengeluaran?',
      message: `Apakah Anda yakin ingin menghapus catatan "${item.keterangan}" sebesar ${formatRupiah(item.jumlah)}?`,
      confirmLabel: 'Ya, Hapus Data',
      cancelLabel: 'Batal',
      type: 'danger',
      details: (
        <div className="flex justify-between items-center text-xs">
          <span>Kategori: {item.kategori} &bull; {formatDateIndonesian(item.tanggal)}</span>
          <span className="font-mono font-bold text-rose-400">{formatRupiah(item.jumlah)}</span>
        </div>
      ),
      onConfirm: () => {
        const deletedItem = item;
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        showToast(
          'success',
          `Pengeluaran "${item.keterangan}" (${formatRupiah(item.jumlah)}) telah dihapus.`,
          'Data Terhapus',
          'delete',
          {
            label: 'Urungkan Hapus',
            onClick: () => {
              setItems((prev) => [deletedItem, ...prev]);
              showToast(
                'info',
                `Catatan "${deletedItem.keterangan}" telah dipulihkan kembali.`,
                'Penghapusan Dibatalkan',
                'tambah'
              );
            },
          }
        );
      },
    });
  };

  // Multi-delete request with confirmation alert modal & undo alert
  const handleMultiDeleteRequest = (selectedIds: string[], totalNominal: number) => {
    setConfirmDialog({
      isOpen: true,
      title: `Konfirmasi Hapus ${selectedIds.length} Transaksi`,
      message: `Anda akan menghapus ${selectedIds.length} catatan transaksi secara permanen dengan total pengeluaran ${formatRupiah(totalNominal)}.`,
      confirmLabel: `Ya, Hapus ${selectedIds.length} Item`,
      cancelLabel: 'Batal',
      type: 'danger',
      details: (
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Jumlah transaksi:</span>
            <span className={`font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>{selectedIds.length} item</span>
          </div>
          <div className="flex justify-between">
            <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Total nominal yang akan dihapus:</span>
            <span className="font-mono font-bold text-rose-500 tabular-nums">{formatRupiah(totalNominal)}</span>
          </div>
        </div>
      ),
      onConfirm: () => {
        const idSet = new Set(selectedIds);
        const backupDeleted = items.filter((i) => idSet.has(i.id));
        setItems((prev) => prev.filter((i) => !idSet.has(i.id)));
        showToast(
          'success',
          `Berhasil menghapus ${selectedIds.length} catatan pengeluaran terpilih (${formatRupiah(totalNominal)}).`,
          'Multi-Delete Selesai',
          'delete',
          {
            label: 'Urungkan Hapus Semua',
            onClick: () => {
              setItems((prev) => [...backupDeleted, ...prev]);
              showToast(
                'info',
                `${backupDeleted.length} transaksi telah dipulihkan kembali.`,
                'Penghapusan Dibatalkan',
                'tambah'
              );
            },
          }
        );
      },
    });
  };

  // Quick edit date directly from table row
  const handleQuickUpdateDate = (id: string, newDate: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, tanggal: newDate } : item))
    );
    showToast('info', 'Tanggal pengeluaran berhasil diperbarui.', 'Tanggal Diubah');
  };

  const handleEditItem = (item: ExpenseItem) => {
    setEditingItem(item);
    setIsEditModalOpen(true);
  };

  const handleAddNewManual = () => {
    setEditingItem(null);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (data: Partial<ExpenseItem> & { id?: string }) => {
    if (data.id) {
      // Edit existing
      setItems((prev) =>
        prev.map((item) =>
          item.id === data.id
            ? {
                ...item,
                tanggal: data.tanggal || item.tanggal,
                kategori: data.kategori || item.kategori,
                keterangan: data.keterangan || item.keterangan,
                jumlah: data.jumlah !== undefined ? data.jumlah : item.jumlah,
              }
            : item
        )
      );
      showToast('success', 'Perubahan catatan pengeluaran berhasil disimpan.', 'Data Diperbarui');
    } else {
      // Add new manual: Trigger Confirmation Alert Modal on Add
      const cleanNominal = data.jumlah || 0;
      const cleanDate = data.tanggal || getTodayDateString();
      const cleanKet = data.keterangan || 'Pengeluaran';
      const cleanKat = data.kategori || 'Makanan & Minuman';

      setConfirmDialog({
        isOpen: true,
        title: 'Konfirmasi Tambah Pengeluaran Baru',
        message: `Apakah Anda yakin ingin menambahkan catatan pengeluaran "${cleanKet}" sebesar ${formatRupiah(cleanNominal)} ke dalam sistem?`,
        confirmLabel: 'Ya, Tambahkan Sekarang',
        cancelLabel: 'Batal',
        type: 'tambah',
        singleButton: false,
        details: (
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Keterangan:</span>
              <span className={`font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>{cleanKet}</span>
            </div>
            <div className="flex justify-between">
              <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Kategori:</span>
              <span className={`font-semibold ${theme === 'dark' ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>{cleanKat}</span>
            </div>
            <div className="flex justify-between">
              <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Tanggal:</span>
              <span className={`font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>{formatDateIndonesian(cleanDate)}</span>
            </div>
            <div className={`flex justify-between border-t pt-1.5 mt-1 font-bold ${theme === 'dark' ? 'border-[#1E352D] text-[#F8FAFC]' : 'border-[#E2E8F0] text-[#0F172A]'}`}>
              <span className={`font-medium ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Nominal:</span>
              <span className={`font-mono text-sm tabular-nums ${theme === 'dark' ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>{formatRupiah(cleanNominal)}</span>
            </div>
          </div>
        ),
        onConfirm: () => {
          const newItem: ExpenseItem = {
            id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            tanggal: cleanDate,
            kategori: cleanKat,
            keterangan: cleanKet,
            jumlah: cleanNominal,
            createdAt: new Date().toISOString(),
            userId: currentUser?.id,
            userName: currentUser?.name,
            userEmail: currentUser?.email,
          };
          setItems((prev) => [newItem, ...prev]);
          showToast(
            'success',
            `Pengeluaran "${newItem.keterangan}" (${formatRupiah(newItem.jumlah)}) pada tanggal ${formatDateIndonesian(newItem.tanggal)} berhasil ditambahkan!`,
            'Pengeluaran Baru Ditambahkan',
            'tambah'
          );
        },
      });
    }
  };

  const handleClearAll = () => {
    const isTargetAdmin = currentUser?.role === 'admin';
    const targetExpenses = isTargetAdmin ? items : currentUserExpenses;
    const targetCount = targetExpenses.length;

    if (targetCount === 0) {
      showToast('info', 'Tidak ada data pengeluaran yang perlu dikosongkan.');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: isTargetAdmin ? 'Hapus Seluruh Data Pengeluaran Sistem?' : 'Hapus Seluruh Riwayat Pengeluaran Anda?',
      message: isTargetAdmin
        ? `Sebagai Administrator, apakah Anda yakin ingin mengosongkan seluruh riwayat pengeluaran sistem (${targetCount} item)?`
        : `Apakah Anda yakin ingin mengosongkan seluruh riwayat catatan pengeluaran akun Anda (${targetCount} item)? Data pengguna lain tidak akan terpengaruh.`,
      confirmLabel: 'Ya, Kosongkan Data',
      cancelLabel: 'Batal',
      type: 'danger',
      onConfirm: () => {
        const backupTarget = [...targetExpenses];
        if (isTargetAdmin) {
          setItems([]);
        } else {
          const targetIds = new Set(targetExpenses.map((t) => t.id));
          setItems((prev) => prev.filter((it) => !targetIds.has(it.id)));
        }
        showToast(
          'warning',
          `Riwayat pengeluaran (${backupTarget.length} catatan) telah dikosongkan.`,
          'Data Dikosongkan',
          'delete',
          {
            label: 'Urungkan Pengosongan',
            onClick: () => {
              setItems((prev) => [...backupTarget, ...prev]);
              showToast(
                'info',
                `${backupTarget.length} catatan pengeluaran telah dipulihkan.`,
                'Data Dipulihkan',
                'tambah'
              );
            },
          }
        );
      },
    });
  };

  const handleExportJson = () => {
    const targetExpenses = currentUser?.role === 'admin' ? items : currentUserExpenses;
    if (targetExpenses.length === 0) {
      showToast('warning', 'Tidak ada data pengeluaran untuk diekspor ke JSON.');
      return;
    }

    const cleanData = targetExpenses.map((i) => ({
      tanggal: i.tanggal,
      kategori: i.kategori,
      keterangan: i.keterangan,
      jumlah: i.jumlah,
      pengguna: i.userName || currentUser?.name,
      email: i.userEmail || currentUser?.email,
    }));
    const payload = {
      metadata: {
        totalItem: targetExpenses.length,
        totalPengeluaran: targetExpenses.reduce((acc, curr) => acc + curr.jumlah, 0),
        mataUang: 'IDR',
        tanggalEkspor: new Date().toISOString(),
        pemilikAkun: currentUser ? `${currentUser.name} (${currentUser.email})` : 'Tamu',
        peran: currentUser?.role || 'user',
      },
      pengeluaran: cleanData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `catatan-pengeluaran-${currentUser?.name.toLowerCase().replace(/\s+/g, '-') || 'user'}-${getTodayDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('info', 'File JSON data pengeluaran akun Anda berhasil diunduh.', 'Ekspor JSON Selesai');
  };

  const handleExportPdf = () => {
    const targetExpenses = currentUser?.role === 'admin' ? items : currentUserExpenses;
    if (targetExpenses.length === 0) {
      showToast('warning', 'Tidak ada data pengeluaran untuk diekspor ke PDF.');
      return;
    }
    try {
      exportExpensesToPdf(targetExpenses, currentUser);
      showToast(
        'success',
        'Laporan pengeluaran keuangan format PDF berhasil diunduh.',
        'Ekspor PDF Selesai'
      );
    } catch (e: any) {
      console.error('PDF export error:', e);
      showToast('error', 'Gagal membuat dokumen PDF: ' + (e?.message || 'Error'));
    }
  };

  const handleRestoreData = (newExpenses: ExpenseItem[]) => {
    setItems(newExpenses);
  };

  // If user is not logged in, show AuthScreen with Login / Register / Demo accounts
  if (!currentUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <div
      className={`min-h-screen ${
        theme === 'dark' ? 'bg-[#091310] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      } flex flex-col font-sans transition-colors duration-300 antialiased relative selection:bg-blue-500/20 selection:text-blue-700 dark:selection:bg-emerald-500/30 dark:selection:text-emerald-200`}
    >
      {/* Subtle Ambient Particle Background */}
      <InteractiveBackgroundCanvas theme={theme} intensity="subtle" showGlyphs={true} />

      {/* Top Navigation */}
      <Navbar
        itemCount={currentUser.role === 'admin' ? items.length : currentUserExpenses.length}
        currentUser={currentUser}
        activeMainView={mainView}
        onChangeMainView={setMainView}
        onClearAll={handleClearAll}
        onExportJson={handleExportJson}
        onExportPdf={handleExportPdf}
        onOpenAdminPanel={handleOpenAdminPanel}
        onOpenBackupModal={() => setIsUserBackupModalOpen(true)}
        onOpenUserResetModal={() => setIsUserResetModalOpen(true)}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSwitchUser={handleSwitchUser}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8 relative z-10">
        {currentUser.role === 'admin' ? (
          /* Khusus Administrator: Hanya melihat data akun & transaksi pengguna, serta menu reset pw, backup/restore, kelola kategori */
          <AdminUserDataView
            expenses={items}
            onOpenManageCategories={() => handleOpenAdminPanel('categories')}
            onOpenResetPassword={(userId) => handleOpenAdminPanel('reset-password', userId)}
            onOpenBackupRestore={() => handleOpenAdminPanel('backup-restore')}
            theme={theme}
          />
        ) : (
          /* Khusus User: Dashboard atau Form Pencatatan Pengeluaran */
          mainView === 'dashboard' ? (
            <div className="space-y-6 sm:space-y-8">
              {/* Kalkulasi Total Pengeluaran di Paling Atas */}
              <ExpenseSummary
                items={currentUserExpenses}
                theme={theme}
                userName={currentUser.name}
                userEmail={currentUser.email}
              />

              <VisualDashboard items={currentUserExpenses} theme={theme} />
            </div>
          ) : (
            <>
              {/* 1. Kalkulasi Total Pengeluaran di Paling Atas */}
              <ExpenseSummary
                items={currentUserExpenses}
                theme={theme}
                userName={currentUser.name}
                userEmail={currentUser.email}
              />

              {/* 2. Input Kalimat Pengeluaran */}
              <ExpenseInput
                onExtract={handleExtract}
                isLoading={isLoading}
                statusMessage={statusMessage}
                theme={theme}
              />

              {/* 3. Structured View Mode Tabs (Tabel vs JSON) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
                  <div className="flex items-center gap-3">
                    <h3 className={`text-base sm:text-lg font-bold tracking-tight ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      Data Pengeluaran Terstruktur
                    </h3>
                    <span className={`text-xs font-medium tabular-nums ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                      · {currentUserExpenses.length} transaksi
                    </span>
                  </div>

                  {/* Toggle Table vs JSON */}
                  <div
                    className={`inline-flex p-1 rounded-xl border transition-colors duration-300 ${
                      theme === 'dark'
                        ? 'bg-[#111E1A] border-[#1E352D]'
                        : 'bg-white border-[#E2E8F0] shadow-xs'
                    }`}
                  >
                    <button
                      type="button"
                      id="tab-view-table"
                      onClick={() => setStructuredSubView('table')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                        structuredSubView === 'table'
                          ? theme === 'dark'
                            ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/20'
                            : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/20'
                          : theme === 'dark'
                          ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Table className="w-3.5 h-3.5" />
                      <span>Tampilan Tabel</span>
                    </button>
                    <button
                      type="button"
                      id="tab-view-json"
                      onClick={() => setStructuredSubView('json')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                        structuredSubView === 'json'
                          ? theme === 'dark'
                            ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/20'
                            : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/20'
                          : theme === 'dark'
                          ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Format JSON</span>
                    </button>
                  </div>
                </div>

                {/* Table or JSON view */}
                {structuredSubView === 'table' ? (
                  <ExpenseTable
                    items={currentUserExpenses}
                    onDeleteItemRequest={handleDeleteItemRequest}
                    onMultiDeleteRequest={handleMultiDeleteRequest}
                    onEditItem={handleEditItem}
                    onAddNewManual={handleAddNewManual}
                    onQuickUpdateDate={handleQuickUpdateDate}
                    categories={categories.map((c) => c.name)}
                    isAdmin={false}
                    theme={theme}
                  />
                ) : (
                  <JsonViewer items={currentUserExpenses} theme={theme} />
                )}
              </div>
            </>
          )
        )}
      </main>

      {/* Edit/Add Modal */}
      <EditExpenseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveEdit}
        initialData={editingItem}
        categories={categories.map((c) => c.name)}
        theme={theme}
      />

      {/* Admin Panel Modal (Kelola Kategori, Reset Password, Backup & Restore) */}
      {currentUser.role === 'admin' && (
        <AdminPanelModal
          isOpen={isAdminPanelOpen}
          onClose={() => setIsAdminPanelOpen(false)}
          currentUser={currentUser}
          expenses={items}
          initialTab={adminInitialTab}
          targetUserId={adminTargetUserId}
          onRestoreData={handleRestoreData}
          onShowToast={showToast}
          onCategoriesUpdated={() => setCategories(getStoredCategories())}
          theme={theme}
        />
      )}

      {/* User Reset Password via Email Modal */}
      <UserResetPasswordModal
        isOpen={isUserResetModalOpen}
        onClose={() => setIsUserResetModalOpen(false)}
        currentUser={currentUser}
        onShowToast={showToast}
        theme={theme}
      />

      {/* User Backup & Restore Modal for Regular User or All Users */}
      <UserBackupModal
        isOpen={isUserBackupModalOpen}
        onClose={() => setIsUserBackupModalOpen(false)}
        currentUser={currentUser}
        expenses={items}
        categories={categories}
        onRestoreData={handleRestoreData}
        onShowToast={showToast}
        theme={theme}
      />

      {/* Reusable Confirmation Alert Dialog for Delete / Multi-Delete / Clear */}
      <ConfirmAlertModal
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        cancelLabel={confirmDialog.cancelLabel}
        type={confirmDialog.type}
        singleButton={confirmDialog.singleButton}
        details={confirmDialog.details}
        theme={theme}
      />

      {/* Floating Animated Toast Alerts for Add, Delete, Restore, Password Resets */}
      <ToastAlertContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Footer */}
      <footer
        className={`relative z-10 border-t py-6 mt-12 transition-colors duration-300 ${
          theme === 'dark'
            ? 'border-[#1E352D] bg-[#091310]/95 text-[#94A3B8]'
            : 'border-[#E2E8F0] bg-white/90 text-[#64748B]'
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
            <span>Format: Tanggal · Kategori · Keterangan · Jumlah (IDR)</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span>
              Masuk sebagai:{' '}
              <strong className={theme === 'dark' ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}>
                {currentUser.name}
              </strong>{' '}
              ({currentUser.role.toUpperCase()})
            </span>
            <span>·</span>
            <span>Simpan otomatis di browser</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
