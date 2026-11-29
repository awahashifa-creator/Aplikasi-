import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastAlertProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastAlertContainer: React.FC<ToastAlertProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2.5 max-w-lg w-[calc(100%-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const isDelete = toast.category === 'delete';
        const isTambah = toast.category === 'tambah';
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex flex-col gap-2 p-3.5 sm:p-4 rounded-xl border shadow-xl backdrop-blur-xl transition-all animate-in slide-in-from-top-3 duration-300 ${
              isDelete || isError
                ? 'bg-white/95 dark:bg-[#111E1A]/95 border-rose-300 dark:border-rose-500/50 text-[#0F172A] dark:text-[#F8FAFC]'
                : isTambah || isSuccess
                ? 'bg-white/95 dark:bg-[#111E1A]/95 border-[#E2E8F0] dark:border-[#10B981]/50 text-[#0F172A] dark:text-[#F8FAFC]'
                : 'bg-white/95 dark:bg-[#111E1A]/95 border-[#E2E8F0] dark:border-[#1E352D] text-[#0F172A] dark:text-[#F8FAFC]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                {/* Icon badge */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                    isDelete || isError
                      ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400'
                      : 'bg-blue-50 dark:bg-[#10B981]/15 border-blue-200 dark:border-[#10B981]/30 text-[#2563EB] dark:text-[#34D399]'
                  }`}
                >
                  {isDelete ? (
                    <Trash2 className="w-5 h-5" />
                  ) : isTambah ? (
                    <PlusCircle className="w-5 h-5" />
                  ) : isError ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : isWarning ? (
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    {toast.title && (
                      <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                        {toast.title}
                      </h4>
                    )}
                    {isDelete && (
                      <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                        · Hapus Data
                      </span>
                    )}
                    {isTambah && (
                      <span className="text-[10px] font-bold text-[#2563EB] dark:text-[#34D399]">
                        · Data Ditambahkan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-snug">{toast.message}</p>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E352D] transition-colors shrink-0 cursor-pointer"
                title="Tutup pemberitahuan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Optional Action Button (e.g. Undo delete) */}
            {toast.action && (
              <div className="flex justify-end pt-1 border-t border-[#E2E8F0] dark:border-[#1E352D]">
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    onDismiss(toast.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#F8FAFC] dark:bg-[#091310] hover:bg-blue-50 dark:hover:bg-[#1E352D] text-[#2563EB] dark:text-[#34D399] transition-colors border border-[#E2E8F0] dark:border-[#1E352D] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{toast.action.label}</span>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
