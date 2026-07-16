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
  Layers3,
  MapPinned,
  Pencil,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { usePublishedProgramme } from '../../hooks/useProgrammes';
import { isAdminRole } from '../../lib/auth/roles';
import { formatCurrency } from '../../lib/utils/format';
import { getProgrammeImageUrl } from '../../lib/utils/programmeImages';

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-amber-300">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
          {description}
        </p>
      ) : null}
    </div>
  );
}

type ListPanelProps = {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  items: string[];
};

function ListPanel({ title, subtitle, icon, items }: ListPanelProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-emerald-200">
          {icon}
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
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

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

function MetricCard({ icon, label, value }: MetricCardProps) {
  return (
    <div className="rounded border border-white/15 bg-white p-5 text-slate-950 shadow-soft dark:border-white/10 dark:bg-slate-900 dark:text-white dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
      <span className="grid h-11 w-11 place-items-center rounded bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-emerald-200">
        {icon}
      </span>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold leading-7">{value}</p>
    </div>
  );
}

export function ProgrammeDetailsPage() {
  const { programmeSlug } = useParams();
  const { profile } = useAuth();
  const { data: programme, error, loading } = usePublishedProgramme(programmeSlug);
  const canEditProgramme = isAdminRole(profile?.role);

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

  const tuitionFee =
    programme.tuition_fee > 0 ? formatCurrency(programme.tuition_fee) : 'To be updated';
  const programmeImageUrl = getProgrammeImageUrl(programme);

  return (
    <>
      {canEditProgramme ? (
        <section className="border-b border-brand-100 bg-brand-50 text-brand-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-50">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-semibold">Admin view</p>
              <p className="mt-1 text-sm text-brand-900/75 dark:text-emerald-50">
                Edit this programme in the CMS to update fees, FAQs, and public page content.
              </p>
            </div>
            <Link
              to={`/admin/programmes?edit=${programme.slug}`}
              className="inline-flex items-center justify-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit in CMS
            </Link>
          </div>
        </section>
      ) : null}

      <section className="relative overflow-hidden bg-brand-900 text-white">
        {programmeImageUrl ? (
          <img
            src={programmeImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        ) : null}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(184,138,46,0.32),transparent_34%),linear-gradient(135deg,rgba(6,52,46,0.95),rgba(15,23,42,0.9))]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.72fr] lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              NACETEM Professional Programme
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {programme.hero_headline || programme.title}
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80">
              {programme.hero_subheading || programme.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/apply/${programme.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded bg-accent-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/programmes"
                className="inline-flex items-center justify-center rounded border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View All Programmes
              </Link>
            </div>
          </div>

          <div className="grid content-start gap-4 rounded border border-white/15 bg-white/10 p-4 backdrop-blur">
            <MetricCard
              icon={<Clock className="h-5 w-5" aria-hidden="true" />}
              label="Duration"
              value={programme.duration}
            />
            <MetricCard
              icon={<MapPinned className="h-5 w-5" aria-hidden="true" />}
              label="Study Mode"
              value={programme.study_mode}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <MetricCard
                icon={<CreditCard className="h-5 w-5" aria-hidden="true" />}
                label="Application Fee"
                value={formatCurrency(programme.application_fee)}
              />
              <MetricCard
                icon={<GraduationCap className="h-5 w-5" aria-hidden="true" />}
                label="Tuition Fee"
                value={tuitionFee}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:px-8">
          <SectionHeading
            eyebrow="Programme Overview"
            title={programme.title}
            description={programme.positioning}
          />
          <div className="space-y-6 text-base leading-8 text-slate-600 dark:text-slate-300">
            <p>{programme.overview || programme.description}</p>
            {programme.learning_outcomes.length > 0 ? (
              <div className="rounded border border-brand-100 bg-brand-50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-emerald-300">
                  Key Objectives
                </p>
                <ul className="mt-4 grid gap-3">
                  {programme.learning_outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="flex gap-3 text-sm leading-6 text-brand-900/80 dark:text-emerald-50"
                    >
                      <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" aria-hidden="true" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {programme.why_choose.length > 0 ? (
        <section className="bg-slate-50 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Why Choose This Programme"
              title="Built for serious professional growth"
            />
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {programme.why_choose.map((reason) => (
                <article
                  key={reason}
                  className="rounded border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
                >
                  <Sparkles className="h-6 w-6 text-accent-600" aria-hidden="true" />
                  <p className="mt-4 text-sm font-semibold leading-6 text-slate-800 dark:text-slate-200">
                    {reason}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <ListPanel
            title="Who Should Apply"
            subtitle="Ideal applicant profiles for this programme."
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            items={programme.target_audience}
          />
          <ListPanel
            title="Admission Requirements"
            subtitle="What applicants should prepare before applying."
            icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
            items={programme.admission_requirements}
          />
          <ListPanel
            title="Graduation Requirements"
            subtitle="Academic expectations for successful completion."
            icon={<BookOpenCheck className="h-5 w-5" aria-hidden="true" />}
            items={programme.graduation_requirements}
          />
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-emerald-200">
                <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                  Career/Professional Value
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Where this programme can strengthen your professional path.
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {programme.professional_value}
            </p>
          </section>
        </div>
      </section>

      {programme.curriculum_highlights.length > 0 ? (
        <section className="bg-white dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Curriculum Highlights"
              title="Organized by semester and learning focus"
              description="Course details are presented in expandable groups for easier review."
            />
            <div className="mt-8 divide-y divide-slate-200 rounded border border-slate-200 bg-white shadow-soft dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
              {programme.curriculum_highlights.map((section, index) => (
                <details key={section.title} className="group p-5" open={index === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-950 dark:text-white">
                    <span className="inline-flex items-center gap-3">
                      <Layers3 className="h-5 w-5 text-brand-700 dark:text-emerald-300" aria-hidden="true" />
                      {section.title}
                    </span>
                    <span className="text-sm text-accent-600 transition group-open:rotate-45">+</span>
                  </summary>
                  <ul className="mt-5 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300 md:grid-cols-2">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {programme.application_process.length > 0 ? (
        <section className="bg-slate-100 dark:bg-slate-900/60">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="Application Process"
                title="Your path from interest to admission"
                description={programme.application_processing_time}
              />
              <Link
                to={`/apply/${programme.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {programme.application_process.map((step, index) => (
                <article
                  key={step}
                  className="rounded border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded bg-brand-700 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="mt-4 text-sm font-semibold leading-6 text-slate-800 dark:text-slate-200">
                    {step}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded border border-brand-100 bg-brand-50 p-6 dark:border-emerald-500/20 dark:bg-emerald-500/10 lg:grid-cols-[1fr_0.85fr] lg:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-amber-300">
              Fees & Application Information
            </p>
            <h2 className="mt-3 text-3xl font-bold text-brand-900 dark:text-white">
              Apply with clarity.
            </h2>
            <p className="mt-4 text-sm leading-7 text-brand-900/75 dark:text-emerald-50">
              {programme.application_processing_time} LMS access is granted only after admission
              acceptance, enrollment completion, and verified tuition payment.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard
              icon={<CreditCard className="h-5 w-5" aria-hidden="true" />}
              label="Application Fee"
              value={formatCurrency(programme.application_fee)}
            />
            <MetricCard
              icon={<GraduationCap className="h-5 w-5" aria-hidden="true" />}
              label="Tuition Fee"
              value={tuitionFee}
            />
          </div>
        </div>
      </section>

      {programme.faqs.length > 0 ? (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <HelpCircle className="mx-auto h-8 w-8 text-brand-700 dark:text-emerald-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-amber-300">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">
              Questions applicants ask
            </h2>
          </div>
          <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white shadow-soft dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
            {programme.faqs.map((faq) => (
              <details key={faq.question} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                  <BadgeCheck className="h-5 w-5 shrink-0 text-brand-700 dark:text-emerald-300" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded border border-slate-200 bg-slate-950 p-8 text-center text-white shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
            Start Your Application
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white">Ready to begin?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/75">
            Start your application for {programme.title} and continue from your applicant
            dashboard.
          </p>
          <Link
            to={`/apply/${programme.slug}`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded bg-accent-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600"
          >
            Apply Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
