import {
  Award,
  ArrowRight,
  BadgeCheck,
  BookMarked,
  BookOpenCheck,
  CalendarDays,
  CreditCard,
  FileCheck2,
  GraduationCap,
  Handshake,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PartnersSection } from '../../components/public/PartnersSection';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';
import { useAuth } from '../../hooks/useAuth';
import {
  getAcademyConsoleData,
  type AcademyConsoleData,
  type AcademyConsoleMetricTone,
  type AcademyConsoleOptionKey,
} from '../../services/academy-console.service';

const workflowCards = [
  {
    title: 'Programme Landing Pages',
    description: 'Public pages will load programme content from Supabase-managed CMS records.',
  },
  {
    title: 'Admissions',
    description: 'Applicants will apply, pay the application fee, and track review decisions.',
  },
  {
    title: 'LMS Access',
    description: 'Students will access learning materials after verified tuition payment.',
  },
];

const initiatives = [
  {
    title: 'NACETEM Digital Academy',
    description:
      'Applied digital skills, innovation management, and workforce readiness for public and private sector teams.',
    imageTone:
      'from-emerald-100 via-white to-slate-100 dark:from-emerald-950 dark:via-slate-800 dark:to-slate-900',
  },
  {
    title: 'Systems Dynamics and Systems Thinking',
    description:
      'Structured decision-making programmes for leaders navigating complex policy and institutional systems.',
    imageTone:
      'from-amber-100 via-white to-slate-100 dark:from-amber-950 dark:via-slate-800 dark:to-slate-900',
  },
  {
    title: 'Public Service Rules Exam Prep',
    description:
      'Focused preparation resources for civil and public service professionals pursuing certification success.',
    imageTone:
      'from-cyan-100 via-white to-slate-100 dark:from-cyan-950 dark:via-slate-800 dark:to-slate-900',
  },
];

const advantages = [
  {
    icon: BookMarked,
    title: 'Evidence-Based Curriculum',
    description:
      'Programmes are shaped around research, policy realities, and measurable workplace outcomes.',
  },
  {
    icon: Award,
    title: 'Government-Backed Certification',
    description:
      'Learners progress through verified admissions, enrollment, learning, and certificate workflows.',
  },
  {
    icon: Handshake,
    title: 'Strategic Industry Partnerships',
    description:
      'Collaborations expand access to modern tools, expert instruction, and relevant career pathways.',
  },
];

const impactStats = [
  { value: '10k+', label: 'Active Learners' },
  { value: '25+', label: 'Specialized Programmes' },
  { value: '150+', label: 'Institutions Supported' },
  { value: '100%', label: 'Verified Access' },
];

const upcomingUpdates = [
  {
    date: '15 Aug 2026',
    category: 'Announcement',
    title: 'Digital Academy Applications Now Open',
    description:
      'Applications are now being accepted for the next cohort of NACETEM Digital Academy programmes.',
  },
  {
    date: '22 Aug 2026',
    category: 'New Programme',
    title: 'New AI & Innovation Courses Available',
    description:
      'Explore newly added courses focused on emerging technologies and innovation management.',
  },
  {
    date: '05 Sep 2026',
    category: 'Deadline',
    title: 'Government Capacity Building Programme Begins',
    description: 'The next training cycle for public sector participants begins in September.',
  },
];

const consoleOptions: Array<{
  key: AcademyConsoleOptionKey;
  icon: typeof FileCheck2;
  label: string;
}> = [
  { key: 'review', icon: FileCheck2, label: 'Review' },
  { key: 'tuition', icon: CreditCard, label: 'Tuition' },
  { key: 'courses', icon: BookOpenCheck, label: 'Courses' },
];

const metricToneClasses: Record<AcademyConsoleMetricTone, string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  cyan: 'bg-cyan-400',
};

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<AcademyConsoleData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeConsoleOption, setActiveConsoleOption] = useState<AcademyConsoleOptionKey | null>(
    null,
  );

  const loadConsoleData = async (option: (typeof consoleOptions)[number]) => {
    setIsLoading(true);
    setError(null);
    setActiveConsoleOption(option.key);

    try {
      const nextData = await getAcademyConsoleData(option.key);

      setData(nextData);
    } catch {
      setData(null);
      setError('Academy data is unavailable right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-transparent">
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(20,124,105,0.16),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.92),rgba(240,247,245,0.86)_48%,rgba(217,236,231,0.72))] dark:bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.2),transparent_34%),linear-gradient(135deg,rgba(2,6,23,0.98),rgba(6,52,46,0.9)_54%,rgba(15,23,42,0.98))]" />
        <div className="pointer-events-none absolute -left-28 top-6 -z-10 h-72 w-72 rounded-full border border-emerald-600/10 dark:border-emerald-300/10" />
        <div className="pointer-events-none absolute -left-16 top-20 -z-10 h-44 w-44 rounded-full border border-emerald-600/10 dark:border-emerald-300/10" />
        <div className="pointer-events-none absolute right-[12%] top-10 -z-10 h-px w-40 rotate-[-24deg] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-slate-50 to-transparent dark:from-slate-950" />
        <div className="home-hero-layout mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/80 bg-amber-50/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-amber-800 shadow-sm dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200 dark:shadow-[0_0_18px_rgba(245,158,11,0.16)]">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_0_4px_rgba(245,158,11,0.12)]" />
              Admissions + Programmes + LMS
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
              Learn, apply, and advance
              <span className="block text-emerald-700 dark:text-emerald-400">
                in one trusted platform.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-700 dark:text-slate-200 sm:text-lg sm:leading-8">
              Discover NACETEM programmes, complete your application, and continue into a secure
              learning experience—all from one place.
            </p>
            <div className="mt-7 grid max-w-2xl gap-3 sm:grid-cols-3">
              {[
                'Database-managed programmes',
                'Secure admissions review',
                'Verified LMS access',
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-xl border border-white/60 bg-white/55 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-slate-100"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/programmes"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-[0_12px_30px_rgba(4,120,87,0.22)] transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 dark:focus:ring-offset-slate-900"
              >
                Explore Programmes
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/facilitators"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-6 py-3 text-sm font-bold text-emerald-700 transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-emerald-300/70 dark:bg-white/10 dark:text-emerald-100 dark:hover:bg-white/15 dark:hover:text-white dark:focus:ring-offset-slate-900"
              >
                Meet our facilitators
              </Link>
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className="rounded-xl border border-emerald-600 bg-white px-6 py-3 text-sm font-bold text-emerald-700 transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-emerald-300/70 dark:bg-white/10 dark:text-emerald-100 dark:hover:bg-white/15 dark:hover:text-white dark:focus:ring-offset-slate-900"
                >
                  Login
                </Link>
              ) : null}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-5 top-8 h-24 w-24 rounded-full bg-emerald-400/25 blur-2xl dark:bg-emerald-300/20" />
            <div className="absolute -right-4 bottom-10 h-28 w-28 rounded-full bg-amber-300/25 blur-2xl dark:bg-amber-300/15" />
            <div className="relative rounded-2xl border border-white/60 bg-white/55 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/55 dark:shadow-[0_18px_55px_rgba(0,0,0,0.32)] md:backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-white/50 pb-4 dark:border-slate-700/50">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                      Floating academy console
                    </p>
                    <p className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {data?.title ?? 'Verified learning journey'}
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300 dark:shadow-[0_0_18px_rgba(245,158,11,0.2)]">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-5 grid gap-3" aria-live="polite">
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={`academy-console-loading-${index}`}
                        className="rounded-xl border border-white/50 bg-white/40 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="h-4 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                          <span className="h-3 w-14 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="mt-3 h-2 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                      </div>
                    ))
                  ) : error ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-sm font-semibold text-amber-800 shadow-sm dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200"
                    >
                      {error}
                    </div>
                  ) : data?.metrics.length ? (
                    data.metrics.map((item) => (
                      <div
                        key={`${item.label}-${item.value}`}
                        className="rounded-xl border border-white/50 bg-white/40 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:bg-white/60 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:bg-slate-800/50 md:backdrop-blur-2xl"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {item.label}
                          </span>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                            {item.value}
                          </span>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-700">
                          <div
                            className={`h-2 rounded-full ${metricToneClasses[item.tone]}`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-white/50 bg-white/40 px-5 py-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl">
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                        Select a console option to load academy data.
                      </p>
                    </div>
                  )}

                  {data?.summary ? (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                      {data.summary}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {consoleOptions.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeConsoleOption === item.key;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void loadConsoleData(item)}
                        className={`rounded-xl border p-3 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/60 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:border-emerald-500/50 dark:hover:bg-slate-800/50 dark:focus:ring-offset-slate-950 md:backdrop-blur-2xl ${
                          isActive
                            ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-500/50 dark:bg-emerald-500/10'
                            : 'border-white/50 bg-white/40 dark:border-slate-700/50 dark:bg-slate-900/40'
                        }`}
                      >
                        {isLoading && isActive ? (
                          <span className="mx-auto block h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700 dark:border-emerald-400/20 dark:border-t-emerald-300" />
                        ) : (
                          <Icon
                            className="mx-auto h-5 w-5 text-emerald-700 dark:text-emerald-300"
                            aria-hidden="true"
                          />
                        )}
                        <p className="mt-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                          {item.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {workflowCards.map((card) => (
            <PlaceholderCard key={card.title} title={card.title} description={card.description} />
          ))}
        </div>
      </section>

      <PartnersSection />

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Learning pathways
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Featured Programmes & Initiatives
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
            Explore targeted academies and exam preparation experiences designed for professional
            growth, institutional capability, and verified learning progression.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {initiatives.map((initiative) => (
            <article
              key={initiative.title}
              className="overflow-hidden rounded-2xl border border-white/50 bg-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/60 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:bg-slate-800/50 md:backdrop-blur-2xl"
            >
              <div className={`h-44 bg-gradient-to-br ${initiative.imageTone}`}>
                <div className="flex h-full items-end p-5">
                  <div className="rounded-xl border border-white/50 bg-white/40 p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl">
                    <BadgeCheck
                      className="h-6 w-6 text-emerald-700 dark:text-emerald-300"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {initiative.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {initiative.description}
                </p>
                <Link
                  to="/programmes"
                  className="mt-5 inline-flex text-sm font-bold text-slate-700 transition-colors hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:text-slate-200 dark:hover:text-emerald-300 dark:focus:ring-offset-slate-900"
                >
                  Explore Programme -&gt;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Latest from NACETEM
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Upcoming News &amp; Updates
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
              Stay informed about programme announcements, application deadlines, new course
              releases, and institutional updates from NACETEM.
            </p>
          </div>
          <Link
            to="/notifications"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-emerald-700 transition-colors hover:text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:text-emerald-300 dark:hover:text-emerald-200 dark:focus:ring-offset-slate-900"
          >
            View All Updates
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {upcomingUpdates.map((update) => (
            <article
              key={update.title}
              className="rounded-2xl border border-white/50 bg-white/40 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/60 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:bg-slate-800/50 md:backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <CalendarDays className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {update.date}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {update.category}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {update.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {update.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/40 bg-white/20 backdrop-blur-lg dark:border-slate-700/40 dark:bg-slate-900/20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              The NACETEM Advantage
            </p>
            <h2 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Driving Innovation through Capacity Building
            </h2>
            <div className="mt-6 space-y-4 text-base leading-8 text-slate-600 dark:text-slate-300">
              <p>
                NACETEM strengthens national innovation systems by equipping professionals,
                institutions, and learners with practical knowledge for technology management,
                public sector excellence, and emerging digital capability.
              </p>
              <p>
                The platform brings admissions, verified payments, programme delivery, assessments,
                and certification into one accountable learning experience.
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {advantages.map((advantage) => {
              const Icon = advantage.icon;
              return (
                <article
                  key={advantage.title}
                  className="flex gap-4 rounded-2xl border border-white/50 bg-white/40 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:bg-white/60 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:bg-slate-800/50 md:backdrop-blur-2xl"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {advantage.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {advantage.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-emerald-500/20 bg-[#082c29] backdrop-blur-lg dark:bg-[#082c29]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {impactStats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-extrabold tracking-tight text-white">{stat.value}</p>
              <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-emerald-50/85">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#0a3531] px-6 py-12 text-center shadow-[0_18px_55px_rgba(4,47,46,0.18)] sm:px-10 dark:border-emerald-300/15 dark:bg-[#082c29]">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to begin your journey with us?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-emerald-50/80 sm:text-lg">
            Explore NACETEM programmes designed to build practical skills, support innovation, and
            advance your professional growth.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/programmes"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-[#0a3531]"
            >
              Explore Programmes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:border-white/50 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/70 focus:ring-offset-2 focus:ring-offset-[#0a3531]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
