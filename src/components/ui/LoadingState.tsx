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
      <div className="rounded-2xl border border-white/50 bg-white/40 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700" />
          <div>
            <h1 className="text-lg font-semibold text-slate-950 dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
