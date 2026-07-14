import type { HTMLAttributes, ReactNode } from 'react';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <article
      className={`rounded-xl border border-slate-200/70 bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] dark:border-white/[0.05] dark:bg-[#161F30]/90 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)] ${className}`}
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
