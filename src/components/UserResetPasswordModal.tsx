import React, { useState } from 'react';
import { Mail, KeyRound, AlertCircle, X, Send, Sparkles } from 'lucide-react';
import { User } from '../types';
import { userResetPasswordByEmail } from '../utils/auth';

interface UserResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onShowToast: (type: 'success' | 'error' | 'info' | 'warning', message: string, title?: string) => void;
  theme?: 'dark' | 'light';
}

export const UserResetPasswordModal: React.FC<UserResetPasswordModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onShowToast,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [email, setEmail] = useState(currentUser.email);
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [resetToken, setResetToken] = useState('');
  const [enteredToken, setEnteredToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Alamat email wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedCode = String(Math.floor(100000 + Math.random() * 900000));
      setResetToken(generatedCode);
      setEnteredToken(generatedCode);
      setStep('verify');
      setIsSubmitting(false);

      onShowToast(
        'info',
        `Email reset password telah dikirim ke ${email}. Kode verifikasi: ${generatedCode}`,
        'Email Reset Terkirim'
      );
    }, 600);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (enteredToken !== resetToken) {
      setErrorMsg('Kode verifikasi tidak sesuai.');
      return;
    }

    if (!newPassword || newPassword.length < 5) {
      setErrorMsg('Kata sandi baru minimal 5 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const res = userResetPasswordByEmail(email, newPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Gagal mengubah kata sandi.');
      return;
    }

    onShowToast(
      'success',
      'Kata sandi akun Anda telah berhasil diperbarui.',
      'Reset Password Berhasil'
    );
    onClose();
  };

  const inputClass = isDark
    ? 'w-full bg-[#091310] border border-[#1E352D] focus:border-[#10B981] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:outline-none focus:ring-2 focus:ring-[#10B981]/25 transition-all'
    : 'w-full bg-white border border-[#E2E8F0] focus:border-[#2563EB] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 transition-all';

  const primaryBtnClass = isDark
    ? 'py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#041F15] font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer'
    : 'py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transition-colors duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${
            isDark ? 'border-[#1E352D] bg-[#091310]/60' : 'border-[#E2E8F0] bg-[#F8FAFC]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                isDark
                  ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                  : 'bg-blue-50 border-blue-200 text-[#2563EB]'
              }`}
            >
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                Reset Password via Email
              </h3>
              <p className={`text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Menu Pengguna: Pembaruan Kata Sandi Mandiri
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isDark
                ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 'request' ? (
            <form onSubmit={handleSendEmail} className="space-y-4">
              <p className={`text-xs leading-relaxed ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                Kirim tautan &amp; kode verifikasi pemulihan kata sandi ke alamat email Anda.
              </p>

              <div className="space-y-1.5">
                <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  Alamat Email Terdaftar
                </label>
                <div className="relative">
                  <Mail
                    className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                      isDark ? 'text-[#34D399]' : 'text-[#2563EB]'
                    }`}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={isSubmitting} className={`w-full ${primaryBtnClass}`}>
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Mengirim...' : 'Kirim Email Verifikasi'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div
                className={`p-3 rounded-xl border space-y-1 text-xs ${
                  isDark
                    ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                    : 'bg-blue-50/70 border-blue-200 text-[#0F172A]'
                }`}
              >
                <div className={`flex items-center gap-1.5 font-semibold ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`}>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Email Simulasi Terkirim ke {email}!</span>
                </div>
                <p className={`text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                  Kode verifikasi reset Anda adalah:{' '}
                  <strong
                    className={`font-mono px-1.5 py-0.5 rounded border ${
                      isDark
                        ? 'text-[#34D399] bg-[#111E1A] border-[#1E352D]'
                        : 'text-[#2563EB] bg-white border-blue-200'
                    }`}
                  >
                    {resetToken}
                  </strong>
                </p>
              </div>

              <div className="space-y-1">
                <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  Kode Verifikasi Email
                </label>
                <input
                  type="text"
                  value={enteredToken}
                  onChange={(e) => setEnteredToken(e.target.value)}
                  placeholder="Contoh: 123456"
                  required
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div className="space-y-1">
                <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 5 karakter"
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className={`text-xs font-semibold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang kata sandi baru"
                  required
                  className={inputClass}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('request')}
                  className={`flex-1 py-2.5 px-3 rounded-xl border font-semibold text-xs transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#091310] hover:bg-[#1E352D] border-[#1E352D] text-[#94A3B8] hover:text-[#F8FAFC]'
                      : 'bg-[#F8FAFC] hover:bg-slate-100 border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Kembali
                </button>
                <button type="submit" className={`flex-1 ${primaryBtnClass}`}>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Simpan Password</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
