import React from 'react';
import { AlertTriangle, Trash2, CheckCircle2, X, PlusCircle } from 'lucide-react';

interface ConfirmAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info' | 'success' | 'tambah';
  singleButton?: boolean;
  details?: React.ReactNode;
  theme?: 'dark' | 'light';
}

export const ConfirmAlertModal: React.FC<ConfirmAlertModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  type = 'danger',
  singleButton = false,
  details,
  theme = 'dark',
}) => {
  if (!isOpen) return null;
  const isDark = theme === 'dark';

  const isDanger = type === 'danger';
  const isTambah = type === 'tambah' || type === 'info';
  const isSuccess = type === 'success';

  const cleanTitle = title.replace(/^Alert:\s*/i, '').replace(/^Alert\s*/i, '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150 relative transition-colors duration-300 ${
          isDark
            ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
            : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
        }`}
      >
        <div
          className={`absolute top-0 inset-x-0 h-1 ${
            isDanger
              ? 'bg-rose-500'
              : isSuccess
              ? 'bg-emerald-500'
              : isDark
              ? 'bg-[#10B981]'
              : 'bg-[#2563EB]'
          }`}
        />

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                isDanger
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                  : isSuccess
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                  : isDark
                  ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#34D399]'
                  : 'bg-blue-50 border-blue-200 text-[#2563EB]'
              }`}
            >
              {isDanger ? (
                <Trash2 className="w-5 h-5 text-rose-500" />
              ) : isTambah ? (
                <PlusCircle className={`w-5 h-5 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
              ) : isSuccess ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              )}
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-bold ${
                    isDanger
                      ? 'text-rose-500'
                      : isTambah
                      ? isDark
                        ? 'text-[#34D399]'
                        : 'text-[#2563EB]'
                      : isSuccess
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                >
                  {isDanger
                    ? 'Konfirmasi Hapus'
                    : isTambah
                    ? 'Konfirmasi Tambah'
                    : isSuccess
                    ? 'Sukses Ditambahkan'
                    : 'Konfirmasi'}
                </span>
              </div>
              <h3 className={`text-sm sm:text-base font-bold ${isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'}`}>
                {cleanTitle}
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                {message}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className={`p-1 rounded-lg transition-colors cursor-pointer ${
                isDark
                  ? 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {details && (
            <div
              className={`p-3 rounded-xl border text-xs ${
                isDark
                  ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
              }`}
            >
              {details}
            </div>
          )}

          <div
            className={`flex items-center justify-end gap-2 pt-3 border-t ${
              isDark ? 'border-[#1E352D]' : 'border-[#E2E8F0]'
            }`}
          >
            {!singleButton && (
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isDark
                    ? 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#091310] border-[#1E352D] hover:bg-[#1E352D]'
                    : 'text-[#64748B] hover:text-[#0F172A] bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100'
                }`}
              >
                {cancelLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer ${
                isDanger
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : isDark
                  ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15]'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
