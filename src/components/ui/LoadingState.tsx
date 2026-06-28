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
      <div className="rounded border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-4">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700" />
          <div>
            <h1 className="text-lg font-semibold text-slate-950">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
