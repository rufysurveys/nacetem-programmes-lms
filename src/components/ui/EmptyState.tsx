import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  children?: ReactNode;
};

export function EmptyState({ title, description, icon: Icon, children }: EmptyStateProps) {
  return (
    <section className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-slate-200/70 bg-white p-10 text-center shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] dark:border-white/[0.05] dark:bg-[#161F30]/80 dark:shadow-[0_24px_70px_rgba(0,0,0,0.22)]">
      {Icon ? (
        <span className="grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-slate-400 ring-1 ring-slate-200/80 dark:bg-white/[0.04] dark:text-slate-500 dark:ring-white/[0.06]">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
      ) : null}
      <h2 className="mt-3 text-xl font-bold text-slate-950 dark:text-white">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}
