import type { ReactNode } from 'react';

type PlaceholderCardProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderCard({ title, description, children }: PlaceholderCardProps) {
  return (
    <article className="rounded border border-slate-200 bg-white p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </article>
  );
}
