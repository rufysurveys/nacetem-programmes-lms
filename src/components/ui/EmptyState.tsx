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
    <section className="rounded border border-slate-200 bg-white p-6 text-center shadow-soft dark:border-slate-700/60 dark:bg-slate-900/40 sm:text-left">
      {Icon ? (
        <Icon className="mx-auto h-6 w-6 text-slate-400 sm:mx-0" aria-hidden="true" />
      ) : null}
      <h2 className="mt-3 text-xl font-bold text-slate-950 dark:text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}
