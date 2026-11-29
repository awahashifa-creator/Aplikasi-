import React from 'react';
import {
  WalletCards,
  CalendarDays,
  FileText,
  LogOut,
  BarChart3,
  ListTodo,
  Tag,
  Sun,
  Moon,
  Trash2,
  ArrowLeftRight,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { formatDateIndonesian, getTodayDateString } from '../utils/formatters';
import { User } from '../types';
import { getStoredAccounts } from '../utils/auth';

interface NavbarProps {
  itemCount: number;
  currentUser: User | null;
  activeMainView: 'expenses' | 'dashboard';
  onChangeMainView: (view: 'expenses' | 'dashboard') => void;
  onClearAll: () => void;
  onExportJson: () => void;
  onExportPdf: () => void;
  onOpenAdminPanel: (tab?: 'reset-password' | 'backup-restore' | 'categories') => void;
  onOpenBackupModal?: () => void;
  onOpenUserResetModal: () => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onSwitchUser?: (user: User) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  itemCount,
  currentUser,
  activeMainView,
  onChangeMainView,
  onClearAll,
  onExportPdf,
  onOpenAdminPanel,
  onOpenBackupModal,
  onLogout,
  theme,
  onToggleTheme,
  onSwitchUser,
}) => {
  const isDark = theme === 'dark';
  const todayStr = getTodayDateString();
  const isAdmin = currentUser?.role === 'admin';
  const accounts = getStoredAccounts();

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-300 ${
        isDark
          ? 'bg-[#091310]/90 border-[#1E352D] text-[#F8FAFC]'
          : 'bg-white/90 border-[#E2E8F0] text-[#0F172A] shadow-xs'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between flex-wrap gap-3">
        {/* Brand & Date */}
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shadow-sm transition-all duration-200 ${
              isDark
                ? 'bg-[#10B981] text-[#041F15] shadow-emerald-500/20'
                : 'bg-[#2563EB] text-white shadow-blue-600/20'
            }`}
          >
            <WalletCards className="w-5 h-5" />
          </div>
          <div>
            <h1
              className={`text-base sm:text-lg font-extrabold tracking-tight font-sans whitespace-nowrap ${
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
              }`}
            >
              Catat<span className={isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}>Pengeluaran</span>
            </h1>
            <p
              className={`text-xs flex items-center gap-1.5 font-medium ${
                isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
              }`}
            >
              <CalendarDays className={`w-3.5 h-3.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
              <span>{formatDateIndonesian(todayStr)}</span>
            </p>
          </div>
        </div>

        {/* View Switcher: Catatan vs Dashboard (Only for regular users) */}
        {!isAdmin ? (
          <div
            className={`flex items-center p-1 rounded-xl border text-xs font-semibold transition-colors duration-300 ${
              isDark
                ? 'bg-[#111E1A] border-[#1E352D]'
                : 'bg-[#F8FAFC] border-[#E2E8F0]'
            }`}
          >
            <button
              type="button"
              id="nav-tab-expenses"
              onClick={() => onChangeMainView('expenses')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg transition-all duration-200 cursor-pointer font-bold whitespace-nowrap shrink-0 ${
                activeMainView === 'expenses'
                  ? isDark
                    ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/25'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/25'
                  : isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
              }`}
            >
              <ListTodo className="w-4 h-4" />
              <span>Pencatatan</span>
            </button>
            <button
              type="button"
              id="nav-tab-dashboard"
              onClick={() => onChangeMainView('dashboard')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg transition-all duration-200 cursor-pointer font-bold whitespace-nowrap shrink-0 ${
                activeMainView === 'dashboard'
                  ? isDark
                    ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/25'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/25'
                  : isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                isDark
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>Mode Administrator</span>
            </span>
          </div>
        )}

        {/* Actions & User Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {/* Dark / Light Mode Switcher */}
          <button
            type="button"
            id="btn-toggle-theme"
            onClick={onToggleTheme}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-[#111E1A] border-[#1E352D] hover:bg-[#1E352D]/80 text-[#F8FAFC]'
                : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] shadow-xs'
            }`}
            title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline font-semibold">Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#2563EB]" />
                <span className="hidden sm:inline font-semibold">Gelap</span>
              </>
            )}
          </button>

          {/* Backup Button for Regular User */}
          {!isAdmin && onOpenBackupModal && (
            <button
              id="btn-backup-user-nav"
              type="button"
              onClick={onOpenBackupModal}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-[#111E1A] hover:bg-[#1E352D]/80 border-[#1E352D] text-[#F8FAFC]'
                  : 'bg-white hover:bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] shadow-xs'
              }`}
              title="Cadangkan & Pulihkan Data Sistem (Backup / Restore JSON)"
            >
              <Database className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
              <span className="hidden sm:inline">Backup</span>
            </button>
          )}

          {/* Export PDF Button (Only for regular user) */}
          {!isAdmin && itemCount > 0 && (
            <button
              id="btn-export-pdf-nav"
              type="button"
              onClick={onExportPdf}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-[#10B981]/15 hover:bg-[#10B981]/25 border-[#10B981]/40 text-[#34D399]'
                  : 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-[#2563EB]'
              }`}
              title="Ekspor Laporan PDF"
            >
              <FileText className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
              <span className="hidden sm:inline">Ekspor PDF</span>
            </button>
          )}

          {/* User Menu / Role Tools */}
          {currentUser && (
            <div
              className={`flex items-center gap-1 rounded-xl border p-1 transition-colors duration-300 ${
                isDark
                  ? 'bg-[#111E1A] border-[#1E352D]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0]'
              }`}
            >
              {/* User badge */}
              <div className="flex items-center gap-2 px-2 py-0.5">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                    isAdmin
                      ? 'bg-amber-500 text-white'
                      : isDark
                      ? 'bg-[#10B981] text-[#041F15]'
                      : 'bg-[#2563EB] text-white'
                  }`}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:block text-left">
                  <div
                    className={`text-xs font-bold leading-tight truncate max-w-[110px] ${
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                    }`}
                  >
                    {currentUser.name}
                  </div>
                  <div
                    className={`text-[10px] uppercase font-mono tracking-wider font-bold ${
                      isAdmin
                        ? isDark
                          ? 'text-amber-400'
                          : 'text-amber-700'
                        : isDark
                        ? 'text-[#34D399]'
                        : 'text-[#2563EB]'
                    }`}
                  >
                    {currentUser.role}
                  </div>
                </div>
              </div>

              {/* Admin Actions */}
              {isAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpenAdminPanel('categories')}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#091310] hover:bg-[#1E352D] text-[#F8FAFC] border-[#1E352D]'
                        : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                    }`}
                    title="Kelola Kategori"
                  >
                    <Tag className={`w-3.5 h-3.5 inline mr-1 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                    <span className="hidden sm:inline">Kategori</span>
                  </button>
                </div>
              )}

              {/* Switch Account Quick Button */}
              {onSwitchUser && (
                <button
                  type="button"
                  onClick={() => {
                    const targetAcc = accounts.find((a) =>
                      isAdmin ? a.role === 'user' : a.role === 'admin'
                    );
                    if (targetAcc) {
                      onSwitchUser({
                        id: targetAcc.id,
                        name: targetAcc.name,
                        email: targetAcc.email,
                        username: targetAcc.username,
                        role: targetAcc.role,
                        createdAt: targetAcc.createdAt,
                      });
                    }
                  }}
                  className={`min-h-[32px] min-w-[32px] flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDark
                      ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]'
                      : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
                  }`}
                  title={isAdmin ? 'Beralih Akun ke Budi Pratama (User)' : 'Beralih Akun ke Administrator'}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Logout Button */}
              <button
                type="button"
                onClick={onLogout}
                className={`min-h-[32px] min-w-[32px] flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isDark
                    ? 'text-[#94A3B8] hover:text-rose-400 hover:bg-[#1E352D]'
                    : 'text-[#64748B] hover:text-rose-600 hover:bg-rose-50'
                }`}
                title="Keluar dari akun"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Clear All Data (User Only) */}
          {!isAdmin && itemCount > 0 && (
            <button
              id="btn-clear-all-nav"
              type="button"
              onClick={onClearAll}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white hover:border-rose-600'
                  : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-600'
              }`}
              title="Hapus semua pengeluaran saya"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kosongkan</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
