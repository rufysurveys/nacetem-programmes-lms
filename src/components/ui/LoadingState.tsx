type LoadingStateProps = {
  title?: string;
  description?: string;
};

export function LoadingState({
  title = 'Loading',
  description = 'Please wait while we prepare this page.',
}: LoadingStateProps) {
  return (
    <section className="mx-auto flex min-h-[420px] w-full max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] dark:border-white/[0.05] dark:bg-[#161F30]/90 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)]">
        <div className="flex items-center gap-4">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700 dark:border-white/10 dark:border-t-emerald-300" />
          <div>
            <h1 className="text-lg font-semibold text-slate-950 dark:text-slate-50">{title}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
