import type { ReactNode } from 'react';

type PageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  children: ReactNode;
};

export function PageShell({ eyebrow, title, description, align = 'left', children }: PageShellProps) {
  const centered = align === 'center';

  return (
    <section
      className={[
        'mx-auto w-full px-4 py-10 sm:px-6 lg:px-8',
        centered
          ? 'max-w-none bg-[linear-gradient(145deg,rgba(240,247,245,0.9),rgba(255,255,255,0.96)_42%,rgba(217,236,231,0.55))] py-14 dark:bg-[linear-gradient(145deg,rgba(15,23,42,0.96),rgba(2,6,23,0.98)_42%,rgba(6,78,59,0.28))] sm:py-16'
          : 'max-w-7xl',
      ].join(' ')}
    >
      <div className={['mb-8 max-w-3xl', centered ? 'mx-auto text-center' : ''].join(' ')}>
        {eyebrow ? (
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent-600">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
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
