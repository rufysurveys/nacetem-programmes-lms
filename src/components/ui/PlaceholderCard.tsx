import type { ReactNode } from 'react';

type PlaceholderCardProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderCard({ title, description, children }: PlaceholderCardProps) {
  return (
    <article className="rounded-2xl border border-white/50 bg-white/40 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/60 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:border-emerald-500/50 dark:hover:bg-slate-800/50 dark:hover:shadow-emerald-500/10 md:backdrop-blur-2xl">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </article>
  );
}
