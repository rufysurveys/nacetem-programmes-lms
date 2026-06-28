import { Link, useParams } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { usePublishedProgramme } from '../../hooks/useProgrammes';
import { formatCurrency } from '../../lib/utils/format';

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProgrammeDetailsPage() {
  const { programmeSlug } = useParams();
  const { data: programme, error, loading } = usePublishedProgramme(programmeSlug);

  if (loading) {
    return <LoadingState title="Loading programme" description="Fetching programme details." />;
  }

  if (error) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error">{error}</Alert>
      </section>
    );
  }

  if (!programme) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert>This programme is not published or could not be found.</Alert>
        <Link
          to="/programmes"
          className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Back to Programmes
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              Programme Details
            </p>
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl">{programme.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-200">
              {programme.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/apply/${programme.slug}`}
                className="rounded bg-accent-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600"
              >
                Start Application
              </Link>
              <Link
                to="/programmes"
                className="rounded border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                All Programmes
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded border border-white/10 bg-white/5">
            {programme.hero_image_url ? (
              <img
                src={programme.hero_image_url}
                alt=""
                className="h-full min-h-[320px] w-full object-cover"
              />
            ) : (
              <div className="flex min-h-[320px] items-center justify-center text-sm font-semibold text-slate-300">
                NACETEM Programme
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Duration</p>
            <p className="mt-2 text-xl font-bold text-slate-950">{programme.duration}</p>
          </div>
          <div className="rounded border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Application Fee
            </p>
            <p className="mt-2 text-xl font-bold text-slate-950">
              {formatCurrency(programme.application_fee)}
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tuition Fee
            </p>
            <p className="mt-2 text-xl font-bold text-slate-950">
              {programme.tuition_fee > 0 ? formatCurrency(programme.tuition_fee) : 'To be updated'}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <DetailList title="Admission Requirements" items={programme.admission_requirements} />
          <DetailList title="Target Audience" items={programme.target_audience} />
          <DetailList title="Learning Outcomes" items={programme.learning_outcomes} />
          <DetailList title="Career Opportunities" items={programme.career_opportunities} />
        </div>

        {programme.faqs.length > 0 ? (
          <section className="mt-8 rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-950">FAQs</h2>
            <div className="mt-4 divide-y divide-slate-200">
              {programme.faqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-900">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </section>
    </>
  );
}
