type ProgressProps = {
  percent: number;
  label?: string;
};

export function Progress({ percent, label }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div>
      {label ? (
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>{label}</span>
          <span>{clamped}%</span>
        </div>
      ) : null}
      <div
        className="mt-2 h-2 overflow-hidden rounded bg-slate-100 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded bg-brand-700" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
