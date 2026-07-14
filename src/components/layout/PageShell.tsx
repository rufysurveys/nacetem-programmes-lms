import type { ReactNode } from 'react';

type PageShellProps = {
  eyebrow?: string;
  eyebrowClassName?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  children: ReactNode;
};

export function PageShell({
  eyebrow,
  eyebrowClassName = 'text-sm font-semibold uppercase tracking-wide text-emerald-700 dark:text-[#10B981]',
  title,
  description,
  align = 'left',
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
