import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import { formatCurrency } from '../../lib/utils/format';

export function ProgrammesPage() {
  const { data: programmes, error, loading } = usePublishedProgrammes();

  if (loading) {
    return <LoadingState title="Loading programmes" description="Fetching published programmes." />;
  }

  return (
    <PageShell
      eyebrow="Programmes"
      title="Available programmes"
      description="Explore NACETEM programmes currently published by the admissions team."
    >
      {error ? <Alert tone="error">{error}</Alert> : null}

      {!error && programmes.length === 0 ? (
        <Alert>No programmes are published yet.</Alert>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {programmes.map((programme) => (
            <article
              key={programme.id}
              className="overflow-hidden rounded border border-slate-200 bg-white shadow-soft"
            >
              <div className="aspect-[16/10] bg-slate-100">
                {programme.hero_image_url ? (
                  <img src={programme.hero_image_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-brand-50 text-sm font-semibold text-brand-700">
                    NACETEM Programme
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <span>{programme.duration}</span>
                  <span>{formatCurrency(programme.application_fee)} application</span>
                </div>
                <h2 className="text-xl font-bold text-slate-950">{programme.title}</h2>
                <p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-600">
                  {programme.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={`/programmes/${programme.slug}`}
                    className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/apply/${programme.slug}`}
                    className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
