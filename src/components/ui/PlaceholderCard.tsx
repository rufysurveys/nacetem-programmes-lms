import type { ReactNode } from 'react';

type PlaceholderCardProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderCard({ title, description, children }: PlaceholderCardProps) {
  return (
    <article className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-0.5 dark:border-white/[0.05] dark:bg-[#161F30]/90 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)]">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </article>
  );
}
