import type { HTMLAttributes, ReactNode } from 'react';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <article
      className={`rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700/60 dark:bg-slate-900/40 ${className}`}
      {...rest}
    >
      {children}
    </article>
  );
}

export function CardHeader({ children, className = '', ...rest }: CardProps) {
  return (
    <div className={`mb-4 ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '', ...rest }: CardProps) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...rest }: CardProps) {
  return (
    <div className={`mt-5 flex flex-wrap items-center gap-3 ${className}`} {...rest}>
      {children}
    </div>
  );
}
