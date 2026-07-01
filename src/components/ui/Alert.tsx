import type { ReactNode } from 'react';

type AlertProps = {
  tone?: 'error' | 'success' | 'info';
  children: ReactNode;
};

const toneClasses = {
  error: 'border-red-200/70 bg-red-50/70 text-red-800 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-200',
  success:
    'border-emerald-200/70 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-200',
  info: 'border-white/50 bg-white/40 text-slate-700 dark:border-slate-700/50 dark:bg-slate-900/40 dark:text-slate-300',
};

export function Alert({ tone = 'info', children }: AlertProps) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl ${toneClasses[tone]}`}
    >
      {children}
    </div>
  );
}
