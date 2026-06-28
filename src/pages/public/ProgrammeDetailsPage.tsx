import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  GraduationCap,
  HelpCircle,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { usePublishedProgramme } from '../../hooks/useProgrammes';
import { formatCurrency } from '../../lib/utils/format';

type SectionPanelProps = {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  items: string[];
};

function SectionPanel({ title, subtitle, icon, items }: SectionPanelProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded bg-brand-50 text-brand-700">
          {icon}
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-950">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm leading-6 text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" aria-hidden="true" />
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
      <section className="relative overflow-hidden bg-brand-900 text-white">
        {programme.hero_image_url ? (
          <img
            src={programme.hero_image_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        ) : null}
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.72fr] lg:px-8">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              Programme Landing Page
            </p>
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl">{programme.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80">
              {programme.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/apply/${programme.slug}`}
                className="inline-flex items-center gap-2 rounded bg-accent-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/programmes"
                className="rounded border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                All Programmes
              </Link>
            </div>
          </div>

          <div className="rounded border border-white/15 bg-white/10 p-5 backdrop-blur">
            <div className="grid gap-4">
              <div className="rounded bg-white p-5 text-slate-950">
                <Clock className="h-6 w-6 text-brand-700" aria-hidden="true" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Duration
                </p>
                <p className="mt-1 text-2xl font-bold">{programme.duration}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded bg-white p-5 text-slate-950">
                  <CreditCard className="h-6 w-6 text-accent-600" aria-hidden="true" />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Application Fee
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {formatCurrency(programme.application_fee)}
                  </p>
                </div>
                <div className="rounded bg-white p-5 text-slate-950">
                  <GraduationCap className="h-6 w-6 text-brand-700" aria-hidden="true" />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tuition Fee
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {programme.tuition_fee > 0
                      ? formatCurrency(programme.tuition_fee)
                      : 'To be updated'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.78fr_1.22fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">Overview</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Built for practical technology leadership.
            </h2>
          </div>
          <p className="text-lg leading-8 text-slate-600">{programme.description}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionPanel
            title="Who Should Apply"
            subtitle="Ideal applicant profiles for this programme."
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            items={programme.target_audience}
          />
          <SectionPanel
            title="Admission Requirements"
            subtitle="What applicants should prepare before applying."
            icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
            items={programme.admission_requirements}
          />
          <SectionPanel
            title="Learning Outcomes"
            subtitle="Capabilities students are expected to develop."
            icon={<BookOpenCheck className="h-5 w-5" aria-hidden="true" />}
            items={programme.learning_outcomes}
          />
          <SectionPanel
            title="Career Opportunities"
            subtitle="Roles and pathways connected to this programme."
            icon={<BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />}
            items={programme.career_opportunities}
          />
        </div>
      </section>

      {programme.application_process.length > 0 ? (
        <section className="bg-slate-100">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
                  Application Process
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-950">Your path to admission</h2>
              </div>
              <Link
                to={`/apply/${programme.slug}`}
                className="inline-flex items-center gap-2 rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              {programme.application_process.map((step, index) => (
                <article key={step} className="rounded border border-slate-200 bg-white p-5 shadow-soft">
                  <span className="grid h-10 w-10 place-items-center rounded bg-brand-700 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="mt-4 text-sm font-semibold leading-6 text-slate-800">{step}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {programme.faqs.length > 0 ? (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <HelpCircle className="mx-auto h-8 w-8 text-brand-700" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-accent-600">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">Questions applicants ask</h2>
          </div>
          <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white shadow-soft">
            {programme.faqs.map((faq) => (
              <details key={faq.question} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-900">
                  {faq.question}
                  <BadgeCheck className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded border border-brand-100 bg-brand-50 p-8 text-center">
          <h2 className="text-3xl font-bold text-brand-900">Ready to begin?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-brand-900/75">
            Start your application for {programme.title} and continue from your applicant
            dashboard.
          </p>
          <Link
            to={`/apply/${programme.slug}`}
            className="mt-6 inline-flex items-center gap-2 rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Apply Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
