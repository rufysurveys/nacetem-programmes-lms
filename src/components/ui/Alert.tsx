import type { ReactNode } from 'react';

type AlertProps = {
  tone?: 'error' | 'success' | 'info';
  children: ReactNode;
};

const toneClasses = {
  error:
    'border-red-200/70 bg-red-50/80 text-red-900 dark:border-red-300/15 dark:bg-red-400/10 dark:text-red-100',
  success:
    'border-emerald-200/70 bg-emerald-50/80 text-emerald-900 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100',
  info:
    'border-slate-200/70 bg-slate-50/85 text-slate-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-100',
};

export function Alert({ tone = 'info', children }: AlertProps) {
  return (
    <div
      className={`rounded-lg border px-4 py-3 text-sm font-medium shadow-[0_12px_34px_rgb(15,23,42,0.05)] ${toneClasses[tone]}`}
    >
      {children}
    </div>
  );
}
