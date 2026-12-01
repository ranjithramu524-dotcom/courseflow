import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success:
    'border-emerald-500/30 bg-white/95 dark:bg-obsidian-900/95 text-emerald-700 dark:text-emerald-300',
  error:
    'border-rose-500/30 bg-white/95 dark:bg-obsidian-900/95 text-rose-700 dark:text-rose-300',
  info:
    'border-crimson-500/30 bg-white/95 dark:bg-obsidian-900/95 text-crimson-700 dark:text-crimson-300',
};

const ICON_BG = {
  success: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  error: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  info: 'bg-crimson-500/15 text-crimson-600 dark:text-crimson-400',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-3 px-4 sm:px-0">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div
            key={toast.id}
            role="alert"
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur-xl animate-slide-up ${STYLES[toast.type] || STYLES.info}`}
          >
            <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ICON_BG[toast.type]}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-obsidian-900 dark:text-white">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
