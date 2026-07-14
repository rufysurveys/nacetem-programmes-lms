import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'brand' | 'danger';

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    'bg-slate-100/80 text-slate-700 ring-1 ring-slate-200/70 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10',
  success:
    'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-300/15',
  warning:
    'bg-amber-50 text-amber-800 ring-1 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-300/15',
  brand:
    'bg-brand-50 text-brand-900 ring-1 ring-brand-100 dark:bg-brand-400/10 dark:text-brand-100 dark:ring-brand-300/15',
  danger: 'bg-red-600 text-white ring-1 ring-red-700/20',
};

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
