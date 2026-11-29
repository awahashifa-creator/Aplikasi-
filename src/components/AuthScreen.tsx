import React, { useState } from 'react';
import {
  WalletCards,
  Lock,
  User as UserIcon,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Sun,
  Moon,
  Info,
} from 'lucide-react';
import { User } from '../types';
import { authenticateUser, registerNewUser, userResetPasswordByEmail } from '../utils/auth';
import { InteractiveBackgroundCanvas } from './InteractiveBackgroundCanvas';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLoginSuccess,
  theme = 'dark',
  onToggleTheme,
}) => {
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>('login');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetFormState = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg('Username/Email dan kata sandi wajib diisi');
      return;
    }

    const result = authenticateUser(identifier.trim(), password);
    if (!result.success || !result.user) {
      setErrorMsg(result.error || 'Login gagal');
      return;
    }

    onLoginSuccess(result.user);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Semua data wajib diisi');
      return;
    }

    if (!email.includes('@')) {
      setErrorMsg('Format email tidak valid');
      return;
    }

    if (password.length < 5) {
      setErrorMsg('Kata sandi minimal 5 karakter');
      return;
    }

    const regResult = registerNewUser(name.trim(), email.trim(), password);

    if (!regResult.success) {
      setErrorMsg(regResult.error || 'Registrasi gagal');
      return;
    }

    const authResult = authenticateUser(email.trim(), password);
    if (authResult.success && authResult.user) {
      onLoginSuccess(authResult.user);
    } else {
      setSuccessMsg('Registrasi berhasil! Silakan masuk dengan akun baru Anda.');
      setTab('login');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!identifier.trim() || !newPassword.trim()) {
      setErrorMsg('Username/Email dan kata sandi baru wajib diisi');
      return;
    }

    if (newPassword.length < 5) {
      setErrorMsg('Kata sandi baru minimal 5 karakter');
      return;
    }

    const res = userResetPasswordByEmail(identifier.trim(), newPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Gagal reset password');
      return;
    }

    setSuccessMsg('Kata sandi berhasil diperbarui! Silakan login dengan kata sandi baru.');
    setTab('login');
    setPassword('');
  };

  const inputClass = isDark
    ? 'w-full border rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-all bg-[#091310] border-[#1E352D] text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/25'
    : 'w-full border rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm focus:outline-none transition-all bg-white border-[#E2E8F0] text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20';

  const primaryBtnClass = isDark
    ? 'w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#041F15] font-bold text-xs sm:text-sm transition-all duration-200 shadow-sm shadow-emerald-500/20 flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.98]'
    : 'w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm transition-all duration-200 shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.98]';

  const labelClass = `text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`;
  const iconClass = `w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`;

  return (
    <div
      className={`min-h-screen relative flex flex-col justify-center items-center px-4 py-8 sm:py-12 transition-colors duration-300 ${
        isDark ? 'bg-[#091310] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background: Subtle Constellation in Dark, Soft Gradient in Light */}
      <InteractiveBackgroundCanvas theme={theme} intensity="subtle" showGlyphs={true} />

      {/* Top right theme toggle */}
      {onToggleTheme && (
        <div className="absolute top-4 right-4 z-20">
          <button
            type="button"
            onClick={onToggleTheme}
            className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md transition-all duration-200 cursor-pointer shadow-xs ${
              isDark
                ? 'bg-[#111E1A] border-[#1E352D] hover:bg-[#1E352D] text-[#F8FAFC]'
                : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
            }`}
            title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="font-bold">Mode Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#2563EB]" />
                <span className="font-bold">Mode Gelap</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <div className="w-full max-w-md relative z-10 space-y-6 my-auto">
        {/* App Logo & Branding */}
        <div className="text-center space-y-2">
          <div
            className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl shadow-md mb-1 ${
              isDark
                ? 'bg-[#10B981] text-[#041F15] shadow-emerald-500/20'
                : 'bg-[#2563EB] text-white shadow-blue-600/20'
            }`}
          >
            <WalletCards className="w-8 h-8" />
          </div>
          <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
            Catat<span className={isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}>Pengeluaran</span>
          </h1>
          <p className={`text-xs sm:text-sm font-medium ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
            Sistem Catatan Pengeluaran &amp; Keuangan Cerdas
          </p>
        </div>

        {/* Main Card */}
        <div
          className={`border rounded-2xl p-6 sm:p-7 backdrop-blur-xl relative transition-all duration-300 ${
            isDark
              ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
          }`}
        >
          {/* Navigation Tabs */}
          <div
            className={`flex rounded-xl p-1 border mb-5 transition-colors duration-300 ${
              isDark ? 'bg-[#091310] border-[#1E352D]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setTab('login');
                resetFormState();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                tab === 'login'
                  ? isDark
                    ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/20'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/20'
                  : isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Form Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                resetFormState();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                tab === 'register'
                  ? isDark
                    ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-sm shadow-emerald-500/20'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/20'
                  : isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Daftar Sendiri
            </button>
          </div>

          {/* Feedback messages */}
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className={labelClass}>Username atau Email</label>
                <div className="relative">
                  <UserIcon className={iconClass} />
                  <input
                    type="text"
                    placeholder="Masukkan username atau email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    autoComplete="username"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className={labelClass}>Kata Sandi</label>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('forgot');
                      resetFormState();
                    }}
                    className={`text-[11px] font-bold transition-colors cursor-pointer ${
                      isDark ? 'text-[#34D399] hover:text-[#10B981]' : 'text-[#2563EB] hover:text-[#1D4ED8]'
                    }`}
                  >
                    Lupa Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className={iconClass} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className={inputClass}
                  />
                </div>
              </div>

              <button type="submit" className={`${primaryBtnClass} mt-2`}>
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <div className={`pt-2 text-center text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    resetFormState();
                  }}
                  className={`font-bold hover:underline cursor-pointer ${isDark ? 'text-[#34D399] hover:text-[#10B981]' : 'text-[#2563EB]'}`}
                >
                  Daftar Sendiri di sini
                </button>
              </div>
            </form>
          )}

          {/* 2. Self Registration Form */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div
                className={`p-3 rounded-xl border text-[11px] flex items-start gap-2 ${
                  isDark
                    ? 'bg-[#091310]/80 border-[#1E352D] text-[#94A3B8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                <Info className={`w-4 h-4 shrink-0 mt-0.5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
                <span>
                  Pendaftaran mandiri otomatis terdaftar sebagai <strong className={isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}>Pengguna</strong>. Hak akses Administrator dijaga secara ketat.
                </span>
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Nama Lengkap</label>
                <div className="relative">
                  <UserIcon className={iconClass} />
                  <input
                    type="text"
                    placeholder="Contoh: Budi Pratama"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Alamat Email</label>
                <div className="relative">
                  <UserIcon className={iconClass} />
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Kata Sandi</label>
                <div className="relative">
                  <Lock className={iconClass} />
                  <input
                    type="password"
                    placeholder="Minimal 5 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <button type="submit" className={`${primaryBtnClass} mt-3`}>
                <span>Daftar Akun Pengguna</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className={`pt-2 text-center text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    resetFormState();
                  }}
                  className={`font-bold hover:underline cursor-pointer ${isDark ? 'text-[#34D399] hover:text-[#10B981]' : 'text-[#2563EB]'}`}
                >
                  Masuk di sini
                </button>
              </div>
            </form>
          )}

          {/* 3. Forgot Password / Reset */}
          {tab === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="text-center space-y-1 mb-2">
                <div
                  className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center border ${
                    isDark
                      ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                      : 'bg-blue-50 border-blue-200 text-[#2563EB]'
                  }`}
                >
                  <KeyRound className="w-5 h-5" />
                </div>
                <h3 className={`text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  Reset Kata Sandi
                </h3>
                <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                  Masukkan username atau email terdaftar dan kata sandi baru untuk akun Anda.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>Username atau Email</label>
                <div className="relative">
                  <UserIcon className={iconClass} />
                  <input
                    type="text"
                    placeholder="Masukkan username atau email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>Kata Sandi Baru</label>
                <div className="relative">
                  <Lock className={iconClass} />
                  <input
                    type="password"
                    placeholder="Kata sandi baru minimal 5 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <button type="submit" className={primaryBtnClass}>
                Reset Kata Sandi Sekarang
              </button>

              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  resetFormState();
                }}
                className={`w-full text-center text-xs transition-colors pt-1 cursor-pointer ${
                  isDark ? 'text-[#94A3B8] hover:text-[#F8FAFC]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Kembali ke Form Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
