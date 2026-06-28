import type { ReactNode } from 'react';

type AlertProps = {
  tone?: 'error' | 'success' | 'info';
  children: ReactNode;
};

const toneClasses = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-slate-200 bg-slate-50 text-slate-700',
};

export function Alert({ tone = 'info', children }: AlertProps) {
  return <div className={`rounded border px-4 py-3 text-sm ${toneClasses[tone]}`}>{children}</div>;
}
