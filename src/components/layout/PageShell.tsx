import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

type PageShellProps = {
  eyebrow?: string;
  eyebrowClassName?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  backLink?: {
    label: string;
    to: string;
  };
  children: ReactNode;
};

export function PageShell({
  eyebrow,
  eyebrowClassName = 'text-sm font-semibold uppercase tracking-wide text-emerald-700 dark:text-[#10B981]',
  title,
  description,
  align = 'left',
  backLink,
  children,
}: PageShellProps) {
  const centered = align === 'center';

  return (
    <section
      className={[
        'mx-auto w-full px-4 py-8 sm:px-6 lg:px-8',
        centered
          ? 'max-w-none bg-slate-50 py-14 dark:bg-[#0B0F19] sm:py-16'
          : 'max-w-7xl',
      ].join(' ')}
    >
      <div className={['mb-8 max-w-3xl', centered ? 'mx-auto text-center' : ''].join(' ')}>
        {backLink ? (
          <Link
            to={backLink.to}
            className="mb-6 inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-700 dark:hover:bg-brand-950/40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLink.label}
          </Link>
        ) : null}
        {eyebrow ? (
          <p className={`mb-3 ${eyebrowClassName}`}>
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
            {description}
          </p>
        ) : null}
      </div>
      <div className={centered ? 'mx-auto flex w-full max-w-xl justify-center' : ''}>
        {children}
      </div>
    </section>
  );
}
