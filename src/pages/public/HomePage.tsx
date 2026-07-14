import {
  Award,
  BadgeCheck,
  BookMarked,
  BookOpenCheck,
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

type ConsoleMetricTone = 'emerald' | 'amber' | 'cyan';

type ConsoleMetric = {
  label: string;
  value: string;
  progress: number;
  tone: ConsoleMetricTone;
};

type AcademyConsoleData = {
  title?: string;
  summary?: string;
  metrics: ConsoleMetric[];
};

type ConsoleOptionKey = 'review' | 'tuition' | 'courses';

const consoleOptions: Array<{
  key: ConsoleOptionKey;
  icon: typeof FileCheck2;
  label: string;
  endpoint: string;
}> = [
  { key: 'review', icon: FileCheck2, label: 'Review', endpoint: '/api/v1/academy/review' },
  { key: 'tuition', icon: CreditCard, label: 'Tuition', endpoint: '/api/v1/academy/tuition' },
  { key: 'courses', icon: BookOpenCheck, label: 'Courses', endpoint: '/api/v1/academy/courses' },
];

const metricToneClasses: Record<ConsoleMetricTone, string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  cyan: 'bg-cyan-400',
};

const academyConsoleFallbackData: Record<ConsoleOptionKey, AcademyConsoleData> = {
  review: {
    title: 'Admissions review',
    summary: 'Applications move through verified admissions review.',
    metrics: [
      { label: 'Applications submitted', value: 'Ready', progress: 100, tone: 'emerald' },
      { label: 'Review window', value: '5-10 days', progress: 72, tone: 'amber' },
      { label: 'Decision tracking', value: 'Active', progress: 88, tone: 'cyan' },
    ],
  },
  tuition: {
    title: 'Tuition verification',
    summary: 'Tuition access depends on secure payment verification.',
    metrics: [
      { label: 'Payment status', value: 'Secure', progress: 86, tone: 'emerald' },
      { label: 'Verification source', value: 'Paystack', progress: 76, tone: 'amber' },
      { label: 'Enrollment unlock', value: 'Protected', progress: 92, tone: 'cyan' },
    ],
  },
  courses: {
    title: 'LMS courses',
    summary: 'Course access is granted only after verified enrollment.',
    metrics: [
      { label: 'Published courses', value: 'Available', progress: 80, tone: 'emerald' },
      { label: 'Learner progress', value: 'Tracked', progress: 68, tone: 'amber' },
      { label: 'Certificates', value: 'Verified', progress: 84, tone: 'cyan' },
    ],
  },
};

function isConsoleMetricTone(value: unknown): value is ConsoleMetricTone {
  return value === 'emerald' || value === 'amber' || value === 'cyan';
}

function normalizeAcademyConsoleData(payload: unknown): AcademyConsoleData {
  const source = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
  const metricsSource = Array.isArray(source.metrics) ? source.metrics : [];

  return {
    title: typeof source.title === 'string' ? source.title : undefined,
    summary: typeof source.summary === 'string' ? source.summary : undefined,
    metrics: metricsSource
      .filter((metric): metric is Record<string, unknown> => Boolean(metric && typeof metric === 'object'))
      .map((metric) => {
        const progress = Number(metric.progress);

        return {
          label: typeof metric.label === 'string' ? metric.label : 'Academy metric',
          value: typeof metric.value === 'string' ? metric.value : String(metric.value ?? ''),
          progress: Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 100) : 0,
          tone: isConsoleMetricTone(metric.tone) ? metric.tone : 'emerald',
        };
      }),
  };
}

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<AcademyConsoleData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeConsoleOption, setActiveConsoleOption] = useState<ConsoleOptionKey | null>(null);

  const loadConsoleData = async (option: (typeof consoleOptions)[number]) => {
    setIsLoading(true);
    setError(null);
    setActiveConsoleOption(option.key);

    try {
      const response = await fetch(option.endpoint, {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Academy console request failed with status ${response.status}`);
      }

      const payload = await response.json();
      const nextData = normalizeAcademyConsoleData(payload);

      setData({
        ...nextData,
        title: nextData.title ?? `${option.label} data`,
      });
    } catch {
      setData(academyConsoleFallbackData[option.key]);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-transparent">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(20,124,105,0.16),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.92),rgba(240,247,245,0.86)_48%,rgba(217,236,231,0.72))] dark:bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.2),transparent_34%),linear-gradient(135deg,rgba(2,6,23,0.98),rgba(6,52,46,0.9)_54%,rgba(15,23,42,0.98))]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-slate-50 to-transparent dark:from-slate-950" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit rounded-full border border-amber-200 bg-amber-100 px-4 py-2 text-xs font-bold uppercase tracking-wide text-amber-800 shadow-sm dark:border-amber-400/50 dark:bg-amber-400/10 dark:text-amber-200 dark:shadow-[0_0_18px_rgba(245,158,11,0.16)]">
              Admissions + Programmes + LMS
            </span>
            <h1 className="mt-6 max-w-3xl text-5xl font-extrabold leading-tight text-slate-950 dark:text-white sm:text-6xl">
              NACETEM Programme Admissions and Learning Platform
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 dark:text-slate-100">
              A modern foundation for programme landing pages, application review, verified
              enrollment, and student learning access.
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
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/programmes"
                className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 dark:focus:ring-offset-slate-900"
              >
                View Programmes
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
                      className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-sm font-semibold text-rose-700 shadow-sm dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200"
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

      <section className="border-y border-emerald-500/20 bg-emerald-600/20 backdrop-blur-lg dark:bg-emerald-900/30">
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
    </div>
  );
}
