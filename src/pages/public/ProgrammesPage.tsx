import { ArrowRight, Clock, CreditCard, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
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
    <>
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1800&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              NACETEM Programmes
            </p>
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
              Build the capability to lead technology, innovation, and emerging science.
            </h1>
            <p className="mt-5 text-lg leading-8 text-white/80">
              Explore published programmes managed directly from the programme CMS.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {!error && programmes.length === 0 ? (
          <Alert>No programmes are published yet.</Alert>
        ) : (
          <div className="grid gap-7 lg:grid-cols-3">
            {programmes.map((programme) => (
              <article
                key={programme.id}
                className="group overflow-hidden rounded border border-slate-200 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-slate-100">
                  {programme.hero_image_url ? (
                    <img
                      src={programme.hero_image_url}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-brand-50 text-sm font-semibold text-brand-700">
                      NACETEM Programme
                    </div>
                  )}
                  <div className="absolute left-4 top-4 rounded bg-white/95 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-brand-700 shadow-sm">
                    Published
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2">
                      <Clock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {programme.duration}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2">
                      <CreditCard className="h-4 w-4 text-accent-600" aria-hidden="true" />
                      {formatCurrency(programme.application_fee)}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold leading-7 text-slate-950">
                    {programme.title}
                  </h2>
                  <p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-600">
                    {programme.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      to={`/programmes/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                      View Programme
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/apply/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      Apply Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
