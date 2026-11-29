import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  ArrowUpDown,
  FileSpreadsheet,
  ShieldCheck,
  Eye,
  Tag,
  Calendar,
  Wallet,
  User as UserIcon,
  ChevronRight,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { ExpenseItem, StoredUserAccount } from '../types';
import {
  formatRupiah,
  formatDateIndonesian,
  getCategoryStyle,
} from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { getStoredAccounts } from '../utils/auth';
import { getStoredCategories } from '../utils/categories';

interface AdminUserDataViewProps {
  expenses: ExpenseItem[];
  onOpenManageCategories: () => void;
  onOpenResetPassword?: (userId?: string) => void;
  onOpenBackupRestore?: () => void;
  theme?: 'dark' | 'light';
}

export const AdminUserDataView: React.FC<AdminUserDataViewProps> = ({
  expenses,
  onOpenManageCategories,
  onOpenResetPassword,
  onOpenBackupRestore,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'transactions' | 'accounts'>('transactions');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  // Load all user accounts from storage
  const allAccounts = useMemo(() => getStoredAccounts(), []);
  const regularUserAccounts = useMemo(
    () => allAccounts.filter((a) => a.role !== 'admin'),
    [allAccounts]
  );

  const categories = useMemo(() => getStoredCategories(), []);

  // Map to get quick user name from ID
  const accountsMap = useMemo(() => {
    const map = new Map<string, StoredUserAccount>();
    allAccounts.forEach((acc) => map.set(acc.id, acc));
    return map;
  }, [allAccounts]);

  const getItemUser = (item: ExpenseItem) => {
    if (item.userId && accountsMap.has(item.userId)) {
      const acc = accountsMap.get(item.userId)!;
      return { name: acc.name, email: acc.email, role: acc.role };
    }
    if (item.userName) {
      return { name: item.userName, email: item.userEmail || '', role: 'user' };
    }
    return { name: 'Pengguna', email: item.userEmail || '', role: 'user' };
  };

  // Distinct list of users from transaction history
  const uniqueUsersInExpenses = useMemo(() => {
    const userMap = new Map<string, { id: string; name: string; email: string; count: number; total: number }>();

    // First seed with regular users from DB
    regularUserAccounts.forEach((u) => {
      userMap.set(u.id, {
        id: u.id,
        name: u.name,
        email: u.email,
        count: 0,
        total: 0,
      });
    });

    // Then aggregate from expenses
    expenses.forEach((item) => {
      const user = getItemUser(item);
      const key = item.userId || user.name;
      if (!userMap.has(key)) {
        userMap.set(key, {
          id: key,
          name: user.name,
          email: user.email,
          count: 0,
          total: 0,
        });
      }
      const existing = userMap.get(key)!;
      existing.count += 1;
      existing.total += item.jumlah;
    });

    return Array.from(userMap.values());
  }, [expenses, regularUserAccounts, accountsMap]);

  // Total expense amount across all users
  const totalExpenseAmount = useMemo(
    () => expenses.reduce((acc, curr) => acc + curr.jumlah, 0),
    [expenses]
  );

  // Filtered transactions for Tab 1
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((item) => {
        const itemUser = getItemUser(item);
        const matchSearch =
          item.keterangan.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.kategori.toLowerCase().includes(searchTerm.toLowerCase()) ||
          itemUser.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          itemUser.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.jumlah.toString().includes(searchTerm);

        const matchUser =
          selectedUserFilter === 'all' ||
          item.userId === selectedUserFilter ||
          itemUser.name === selectedUserFilter;

        const matchCategory =
          selectedCategory === 'all' || item.kategori === selectedCategory;

        return matchSearch && matchUser && matchCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') {
          return new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime();
        }
        if (sortBy === 'date-asc') {
          return new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime();
        }
        if (sortBy === 'amount-desc') {
          return b.jumlah - a.jumlah;
        }
        if (sortBy === 'amount-asc') {
          return a.jumlah - b.jumlah;
        }
        return 0;
      });
  }, [expenses, searchTerm, selectedUserFilter, selectedCategory, sortBy, accountsMap]);

  const filteredExpenseAmount = useMemo(
    () => filteredExpenses.reduce((acc, curr) => acc + curr.jumlah, 0),
    [filteredExpenses]
  );

  // User accounts table rows for Tab 2
  const userAccountRows = useMemo(() => {
    return uniqueUsersInExpenses.map((u) => {
      const userTxs = expenses.filter((e) => e.userId === u.id || getItemUser(e).name === u.name);
      const totalAmount = userTxs.reduce((sum, curr) => sum + curr.jumlah, 0);
      return {
        ...u,
        txCount: userTxs.length,
        totalAmount,
      };
    });
  }, [uniqueUsersInExpenses, expenses]);

  const handleInspectUserTransactions = (userId: string) => {
    setSelectedUserFilter(userId);
    setActiveTab('transactions');
  };

  return (
    <div className="space-y-6">
      {/* Header Info: Read-Only Admin Mode */}
      <div
        className={`border rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            isDark
              ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
              : 'bg-amber-50 border-amber-200 text-amber-600'
          }`}>
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={`text-base sm:text-lg font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Data Pengguna (Mode Administrator)
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border font-mono ${
                isDark
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                Hanya Lihat Data
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
              Memantau data seluruh akun dan riwayat transaksi pengguna secara transparan.
            </p>
          </div>
        </div>

        {/* Admin Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            id="btn-admin-view-reset-pw"
            onClick={() => onOpenResetPassword?.()}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-[#091310] text-[#F8FAFC] hover:bg-[#1E352D] border-[#1E352D]'
                : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 border-[#E2E8F0]'
            }`}
            title="Menu Reset Password Pengguna"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-500" />
            <span>Reset Password</span>
          </button>

          <button
            type="button"
            id="btn-admin-view-backup-restore"
            onClick={() => onOpenBackupRestore?.()}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-[#091310] text-[#F8FAFC] hover:bg-[#1E352D] border-[#1E352D]'
                : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 border-[#E2E8F0]'
            }`}
            title="Fitur Backup dan Restore Database JSON"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
            <span>Backup &amp; Restore</span>
          </button>

          <button
            type="button"
            id="btn-admin-view-manage-cat"
            onClick={onOpenManageCategories}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-[#091310] text-[#F8FAFC] hover:bg-[#1E352D] border-[#1E352D]'
                : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 border-[#E2E8F0]'
            }`}
            title="Kelola Daftar Kategori Transaksi"
          >
            <Tag className={`w-3.5 h-3.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
            <span>Kelola Kategori</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Users */}
        <div
          className={`border rounded-2xl p-4 sm:p-5 transition-colors duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Akun Pengguna</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              isDark ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]' : 'bg-blue-50 border-blue-200 text-[#2563EB]'
            }`}>
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-mono tabular-nums ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            {uniqueUsersInExpenses.length}
          </div>
          <p className={`text-[11px] mt-1 font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Akun terdaftar aktif</p>
        </div>

        {/* Total User Transactions */}
        <div
          className={`border rounded-2xl p-4 sm:p-5 transition-colors duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Transaksi</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              isDark ? 'bg-sky-500/15 border-sky-500/30 text-sky-400' : 'bg-sky-50 border-sky-200 text-sky-600'
            }`}>
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-mono tabular-nums ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            {expenses.length}
          </div>
          <p className={`text-[11px] mt-1 font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Seluruh data transaksi</p>
        </div>

        {/* Total Spending */}
        <div
          className={`border rounded-2xl p-4 sm:p-5 transition-colors duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Total Nominal User</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              isDark ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}>
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-xl sm:text-2xl font-black font-mono tabular-nums truncate ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            {formatRupiah(totalExpenseAmount)}
          </div>
          <p className={`text-[11px] mt-1 font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Akumulasi pengeluaran</p>
        </div>

        {/* Categories available */}
        <div
          className={`border rounded-2xl p-4 sm:p-5 transition-colors duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Kategori Tersedia</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              isDark ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' : 'bg-cyan-50 border-cyan-200 text-cyan-600'
            }`}>
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-mono tabular-nums ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            {categories.length}
          </div>
          <p className={`text-[11px] mt-1 font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Kategori terdaftar</p>
        </div>
      </div>

      {/* Tabs: Transaksi Pengguna vs Akun Pengguna */}
      <div className={`flex items-center justify-between flex-wrap gap-3 border-b pb-3 ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            id="tab-admin-transactions"
            onClick={() => setActiveTab('transactions')}
            className={`min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'transactions'
                ? isDark
                  ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm'
                : isDark
                ? 'bg-[#111E1A] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#1E352D]'
                : 'bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Data Transaksi Pengguna ({expenses.length})</span>
          </button>
          <button
            type="button"
            id="tab-admin-accounts"
            onClick={() => setActiveTab('accounts')}
            className={`min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'accounts'
                ? isDark
                  ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm'
                : isDark
                ? 'bg-[#111E1A] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#1E352D]'
                : 'bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Akun Pengguna Terdaftar ({regularUserAccounts.length})</span>
          </button>
        </div>

        {activeTab === 'transactions' && selectedUserFilter !== 'all' && (
          <div className={`inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl font-medium border ${
            isDark
              ? 'text-[#34D399] bg-[#10B981]/10 border-[#10B981]/30'
              : 'text-[#2563EB] bg-blue-50 border-blue-200'
          }`}>
            <span>Filter Aktif:</span>
            <strong className={isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}>
              {uniqueUsersInExpenses.find((u) => u.id === selectedUserFilter)?.name || selectedUserFilter}
            </strong>
            <button
              type="button"
              onClick={() => setSelectedUserFilter('all')}
              className={`ml-1 text-xs font-bold cursor-pointer ${isDark ? 'text-[#94A3B8] hover:text-rose-400' : 'text-[#64748B] hover:text-rose-600'}`}
              title="Reset filter pengguna"
            >
              &times; Hapus
            </button>
          </div>
        )}
      </div>

      {/* Tab 1: DATA TRANSAKSI PENGGUNA */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          {/* Controls: Search & Dropdowns */}
          <div
            className={`flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl border transition-colors duration-300 ${
              isDark
                ? 'bg-[#111E1A] border-[#1E352D] fintech-card-dark'
                : 'bg-white border-[#E2E8F0] fintech-card-light'
            }`}
          >
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`} />
              <input
                id="admin-search-tx"
                type="text"
                placeholder="Cari nama pengguna, email, keterangan, atau nominal..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full min-h-[44px] rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm focus:outline-none border transition-colors ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:bg-white'
                }`}
              />
            </div>

            {/* Dropdown Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs border min-h-[44px] transition-colors ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                }`}
              >
                <Users className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <select
                  id="admin-select-user"
                  value={selectedUserFilter}
                  onChange={(e) => setSelectedUserFilter(e.target.value)}
                  className={`bg-transparent focus:outline-none cursor-pointer border-none text-xs max-w-[160px] truncate font-medium ${
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                  }`}
                >
                  <option value="all" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Semua Pengguna ({uniqueUsersInExpenses.length})
                  </option>
                  {uniqueUsersInExpenses.map((u) => (
                    <option key={u.id} value={u.id} className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs border min-h-[44px] transition-colors ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                }`}
              >
                <Filter className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <select
                  id="admin-select-cat"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`bg-transparent focus:outline-none cursor-pointer border-none text-xs max-w-[150px] truncate font-medium ${
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                  }`}
                >
                  <option value="all" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Semua Kategori
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name} className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs border min-h-[44px] transition-colors ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                }`}
              >
                <ArrowUpDown className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <select
                  id="admin-select-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={`bg-transparent focus:outline-none cursor-pointer border-none text-xs font-medium ${
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                  }`}
                >
                  <option value="date-desc" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Tanggal (Terbaru)
                  </option>
                  <option value="date-asc" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Tanggal (Terlama)
                  </option>
                  <option value="amount-desc" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Nominal (Terbesar)
                  </option>
                  <option value="amount-asc" className={isDark ? 'bg-[#111E1A] text-[#F8FAFC]' : 'bg-white text-[#0F172A]'}>
                    Nominal (Terkecil)
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div
            className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${
              isDark
                ? 'bg-[#111E1A] border-[#1E352D] fintech-card-dark'
                : 'bg-white border-[#E2E8F0] fintech-card-light'
            }`}
          >
            {filteredExpenses.length === 0 ? (
              <div className={`p-8 sm:p-12 text-center text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Tidak ada data transaksi yang sesuai filter pencarian.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead
                    className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                      isDark
                        ? 'bg-[#091310] border-[#1E352D] text-[#94A3B8]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    <tr>
                      <th scope="col" className="py-3.5 px-3 text-center w-[44px] font-mono">
                        #
                      </th>
                      <th scope="col" className="py-3.5 px-4 w-[140px]">
                        Tanggal
                      </th>
                      <th scope="col" className="py-3.5 px-4 w-[180px]">
                        Pengguna
                      </th>
                      <th scope="col" className="py-3.5 px-4 w-[160px]">
                        Kategori
                      </th>
                      <th scope="col" className="py-3.5 px-4">
                        Keterangan
                      </th>
                      <th scope="col" className="py-3.5 px-4 text-right w-[150px]">
                        Nominal (IDR)
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-[#1E352D]/80' : 'divide-[#E2E8F0]'}`}>
                    {filteredExpenses.map((item, index) => {
                      const itemUser = getItemUser(item);
                      const catStyle = getCategoryStyle(item.kategori);

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${
                            isDark ? 'hover:bg-[#1E352D]/35 text-[#F8FAFC]' : 'hover:bg-[#F8FAFC] text-[#0F172A]'
                          }`}
                        >
                          <td className={`py-3.5 px-3 text-center whitespace-nowrap font-mono text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                            {index + 1}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-medium text-xs">
                            <div className="flex items-center gap-1.5">
                              <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                              <span>{formatDateIndonesian(item.tanggal)}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded-xl border flex items-center justify-center text-xs font-bold shrink-0 ${
                                isDark
                                  ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                                  : 'bg-blue-50 border-blue-200 text-[#2563EB]'
                              }`}>
                                {itemUser.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className={`font-semibold truncate text-xs ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                                  {itemUser.name}
                                </div>
                                <div className={`text-[10px] truncate ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                                  {itemUser.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                            >
                              <CategoryIcon category={item.kategori} className="w-3.5 h-3.5 shrink-0" />
                              <span>{item.kategori}</span>
                            </span>
                          </td>
                          <td className={`py-3.5 px-4 font-medium ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                            <div className="flex flex-col">
                              <span>{item.keterangan}</span>
                              {item.rawInputSnippet && (
                                <span className={`text-[10px] italic truncate max-w-sm font-normal ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                                  Dari input: &ldquo;{item.rawInputSnippet}&rdquo;
                                </span>
                              )}
                            </div>
                          </td>
                          <td className={`py-3.5 px-4 text-right whitespace-nowrap font-mono tabular-nums font-black text-sm ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                            {formatRupiah(item.jumlah)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Table Footer with Summary Stats */}
            {filteredExpenses.length > 0 && (
              <div
                className={`p-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#94A3B8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                <span>
                  Menampilkan <strong className={isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}>{filteredExpenses.length}</strong> transaksi dari{' '}
                  <strong className={isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}>{uniqueUsersInExpenses.length}</strong> pengguna
                </span>
                <div className="flex items-center gap-2">
                  <span>Subtotal Terfilter:</span>
                  <span className={`font-mono tabular-nums font-bold text-sm ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                    {formatRupiah(filteredExpenseAmount)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: DAFTAR AKUN PENGGUNA */}
      {activeTab === 'accounts' && (
        <div
          className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] fintech-card-light'
          }`}
        >
          <div className={`p-5 border-b flex items-center justify-between gap-3 ${isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'}`}>
            <div>
              <h3 className={`text-sm font-bold flex items-center gap-2 ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                <Users className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <span>Daftar Seluruh Pengguna Sistem</span>
              </h3>
              <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Informasi profil pengguna, riwayat pendaftaran, serta volume transaksi pengeluaran.
              </p>
            </div>
            <span
              className={`text-xs font-mono tabular-nums px-3 py-1 rounded-xl border font-bold shrink-0 ${
                isDark
                  ? 'bg-[#091310] text-[#F8FAFC] border-[#1E352D]'
                  : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              {userAccountRows.length} Akun
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead
                className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#94A3B8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                <tr>
                  <th scope="col" className="py-3.5 px-3 w-[44px] text-center font-mono">
                    #
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Nama &amp; Email Pengguna
                  </th>
                  <th scope="col" className="py-3.5 px-4 w-[110px]">
                    Role
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-center w-[130px]">
                    Total Transaksi
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right w-[170px]">
                    Total Pengeluaran
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-center w-[140px]">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-[#1E352D]/80' : 'divide-[#E2E8F0]'}`}>
                {userAccountRows.map((u, idx) => (
                  <tr
                    key={u.id}
                    className={`transition-colors ${
                      isDark ? 'hover:bg-[#1E352D]/35 text-[#F8FAFC]' : 'hover:bg-[#F8FAFC] text-[#0F172A]'
                    }`}
                  >
                    <td className={`py-3.5 px-3 text-center whitespace-nowrap font-mono text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-xs ${
                          isDark
                            ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                            : 'bg-blue-50 border-blue-200 text-[#2563EB]'
                        }`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={`font-semibold text-xs ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>{u.name}</div>
                          <div className={`text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        isDark
                          ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30'
                          : 'bg-blue-50 text-[#2563EB] border-blue-200'
                      }`}>
                        Pengguna
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap font-mono tabular-nums text-xs">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-semibold border ${
                          isDark
                            ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                        }`}
                      >
                        {u.txCount} Catatan
                      </span>
                    </td>
                    <td className={`py-3.5 px-4 text-right whitespace-nowrap font-mono tabular-nums text-xs font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                      {formatRupiah(u.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleInspectUserTransactions(u.id)}
                          className={`min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                            isDark
                              ? 'text-[#F8FAFC] bg-[#091310] hover:bg-[#1E352D] border-[#1E352D]'
                              : 'text-[#0F172A] bg-[#F8FAFC] hover:bg-slate-100 border-[#E2E8F0]'
                          }`}
                          title="Filter transaksi pengguna ini"
                        >
                          <span>Lihat</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenResetPassword?.(u.id)}
                          className={`min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                            isDark
                              ? 'text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/30'
                              : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-200'
                          }`}
                          title={`Reset password akun ${u.name}`}
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
