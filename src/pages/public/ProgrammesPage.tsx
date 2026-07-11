import { ArrowRight, Clock, CreditCard, GraduationCap, MapPinned, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PartnersSection } from '../../components/public/PartnersSection';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import { formatCurrency } from '../../lib/utils/format';
import { getProgrammeImageUrl } from '../../lib/utils/programmeImages';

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
            src="/images/programmes/professional-master-technology-management.png"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(184,138,46,0.28),transparent_34%),linear-gradient(135deg,rgba(6,52,46,0.96),rgba(15,23,42,0.9))]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-5xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              NACETEM Admissions
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Professional programmes for technology, innovation, and advanced science leadership.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80">
              Explore database-managed postgraduate and professional programmes, then apply online
              when you find the right fit.
            </p>
          </div>

          <div className="mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
            <div className="rounded border border-white/15 bg-white/10 p-5 backdrop-blur">
              <Sparkles className="h-6 w-6 text-accent-500" aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-white/70">
                Application Fee
              </p>
              <p className="mt-1 text-2xl font-bold">{formatCurrency(500000)}</p>
            </div>
            <div className="rounded border border-white/15 bg-white/10 p-5 backdrop-blur">
              <Clock className="h-6 w-6 text-accent-500" aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-white/70">
                Admissions Review
              </p>
              <p className="mt-1 text-lg font-bold">5 to 10 business days after fee payment</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {!error && programmes.length === 0 ? (
          <Alert>No programmes are published yet.</Alert>
        ) : (
          <div className="grid gap-7 lg:grid-cols-3">
            {programmes.map((programme) => (
              <article
                key={programme.id}
                className="group flex h-full flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {getProgrammeImageUrl(programme) ? (
                    <img
                      src={getProgrammeImageUrl(programme) ?? ''}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-brand-50 text-sm font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-emerald-200">
                      NACETEM Programme
                    </div>
                  )}
                  <div className="absolute left-4 top-4 rounded bg-white/95 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-brand-700 shadow-sm">
                    Published
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <Clock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {programme.duration}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <MapPinned className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {programme.study_mode}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <CreditCard className="h-4 w-4 text-accent-600" aria-hidden="true" />
                      {formatCurrency(programme.application_fee)}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold leading-7 text-slate-950 dark:text-white">
                    {programme.title}
                  </h2>
                  <p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {programme.hero_subheading || programme.description}
                  </p>

                  <div className="mt-5 rounded bg-brand-50 p-4 text-sm leading-6 text-brand-900/75 dark:bg-brand-900/40 dark:text-emerald-100">
                    {programme.application_processing_time}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    <Link
                      to={`/programmes/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                      View Programme
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/apply/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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

      <PartnersSection compact />
    </>
  );
}
