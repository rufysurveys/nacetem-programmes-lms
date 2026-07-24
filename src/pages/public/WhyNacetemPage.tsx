import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ExternalLink,
  GraduationCap,
  Landmark,
  Lightbulb,
  Network,
  Quote,
  Rocket,
  Target,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PartnersSection } from '../../components/public/PartnersSection';

const reasons = [
  {
    icon: Landmark,
    title: 'A national centre with a clear mandate',
    description:
      'NACETEM is a Federal Government agency dedicated to building capability and advancing policy research in science, technology and innovation management.',
  },
  {
    icon: Lightbulb,
    title: 'Learn where technology meets leadership',
    description:
      'Go beyond technical knowledge. Learn to align innovation, people, policy and strategy to solve real organisational and national challenges.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Knowledge you can use at work',
    description:
      'Programme structures connect rigorous coursework with independent research, practical organisational problems and, where applicable, industrial experience.',
  },
  {
    icon: Users,
    title: 'Practitioner-informed learning',
    description:
      'Learn in an environment shaped by researchers, policy specialists and technology-management professionals working across public and private sectors.',
  },
  {
    icon: Network,
    title: 'An ecosystem built on collaboration',
    description:
      'NACETEM’s mandate includes collaboration with established institutions in Nigeria and abroad for training, research and consultancy.',
  },
  {
    icon: Rocket,
    title: 'Prepared for technology-led change',
    description:
      'Build the strategic, analytical and innovation capabilities needed to lead change in industry, government, research and enterprise.',
  },
];

const outcomes = [
  'Translate science and technology into practical organisational value',
  'Build technology and innovation strategies that support wider goals',
  'Lead innovation and technology-based change with confidence',
  'Make stronger evidence-informed decisions',
  'Approach workplace challenges through applied research',
  'Contribute meaningfully to sustainable development',
];

const audiences = [
  'Scientists, engineers and researchers',
  'Public-sector and policy professionals',
  'Managers and emerging leaders',
  'Entrepreneurs and innovation professionals',
  'Project and development practitioners',
  'Graduates building a future-facing career',
];

const sources = [
  {
    label: 'NACETEM at a glance',
    href: 'https://www.nacetem.gov.ng/nacetem%40glance.pdf',
  },
  {
    label: 'Professional Master in Technology Management',
    href: 'https://nacetem.gov.ng/wp/2025/05/01/professional-master-in-technology-management-m-tech/',
  },
  {
    label: 'Postgraduate Diploma in Technology Management',
    href: 'https://nacetem.gov.ng/wp/2025/05/01/postgraduate-diploma-in-technology-management/',
  },
  {
    label: 'NACETEM research',
    href: 'https://nacetem.gov.ng/research/',
  },
];

export function WhyNacetemPage() {
  return (
    <div className="overflow-hidden bg-transparent">
      <section className="relative isolate bg-[#062f2b] text-white">
        <img
          src="/images/Leadership in the age of Technology.png"
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_18%,rgba(245,158,11,0.28),transparent_26%),linear-gradient(105deg,rgba(4,47,43,0.99)_18%,rgba(4,47,43,0.88)_58%,rgba(15,23,42,0.75))]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-100 backdrop-blur">
              <BadgeCheck className="h-4 w-4 text-amber-300" aria-hidden="true" />
              Why study with NACETEM?
            </span>
            <h1 className="mt-6 max-w-4xl text-4xl font-extrabold uppercase leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              Why Study with NACETEM?
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-emerald-50/85">
              Learn to lead the ideas, technologies and innovations shaping tomorrow. Study at
              the intersection of technology, management and public policy—and develop the
              practical judgement to turn knowledge into impact.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/programmes"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_16px_40px_rgba(245,158,11,0.25)] hover:bg-amber-300"
              >
                Explore our programmes
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/facilitators"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur hover:bg-white/15"
              >
                Meet our facilitators
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Since 1992', 'Developing STI-management capability'],
              ['Federal agency', 'A trusted public-sector institution'],
              ['Applied learning', 'Coursework, research and practice'],
              ['Cross-sector', 'Relevant to government and industry'],
            ].map(([value, label], index) => (
              <div
                key={label}
                className={`rounded-2xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-md ${
                  index % 2 ? 'sm:translate-y-6' : ''
                }`}
              >
                <p className="text-2xl font-extrabold text-amber-300">{value}</p>
                <p className="mt-2 text-sm leading-6 text-emerald-50/75">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
            Built for meaningful impact
          </p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            More than a qualification. A new way to create value.
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">
            NACETEM’s work sits at the point where knowledge becomes policy, innovation becomes
            enterprise, and technology becomes a tool for sustainable development.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_24px_60px_rgba(5,150,105,0.12)] dark:border-white/10 dark:bg-white/[0.05]"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-300">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white/60 dark:border-white/10 dark:bg-white/[0.025]">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div className="relative">
            <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-300/25 to-amber-300/20 blur-2xl" />
            <img
              src="/images/8J5A0040.JPG"
              alt="NACETEM leadership"
              className="aspect-[4/3] w-full rounded-2xl object-cover object-top shadow-[0_28px_70px_rgba(15,23,42,0.18)]"
            />
            <div className="absolute -bottom-6 left-5 right-5 rounded-2xl border border-white/70 bg-white/95 p-5 shadow-xl backdrop-blur dark:border-white/10 dark:bg-slate-900/95 sm:left-auto sm:w-80">
              <Quote className="h-7 w-7 text-amber-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold leading-6 text-slate-800 dark:text-slate-100">
                Preparing people to manage science, technology and innovation for sustainable
                development.
              </p>
            </div>
          </div>

          <div className="pt-8 lg:pt-0">
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
              A distinctive learning environment
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              Grounded in Nigeria. Connected to the future.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">
              Established by the Federal Government and headquartered at Obafemi Awolowo
              University, Ile-Ife, NACETEM was created to strengthen the human capacity needed to
              manage science, technology and innovation. That mission gives your learning a
              practical national and industry context.
            </p>
            <div className="mt-7 space-y-4">
              {[
                ['Real-world relevance', 'Study challenges drawn from organisations, industry and public policy.'],
                ['Interdisciplinary thinking', 'Connect management with science, innovation, enterprise and sustainability.'],
                ['Purposeful development', 'Build capability that can improve your career, organisation and society.'],
              ].map(([title, text]) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-extrabold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
        <article className="rounded-3xl bg-[#083f39] p-7 text-white shadow-[0_24px_70px_rgba(6,78,70,0.18)] sm:p-10">
          <Target className="h-9 w-9 text-amber-300" aria-hidden="true" />
          <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-white">
            What you can take forward
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/75">
            The exact outcomes depend on your chosen programme, but NACETEM’s published programme
            objectives consistently emphasise strategy, innovation, sustainable development and
            technology-led change.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {outcomes.map((item) => (
              <div key={item} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <p className="text-sm font-semibold leading-6 text-white/90">{item}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="surface-card p-7 sm:p-10">
          <GraduationCap className="h-9 w-9 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em]">
            Is NACETEM right for you?
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
            Our learning community welcomes ambitious people who want to make better decisions,
            manage innovation and create solutions with lasting relevance.
          </p>
          <ul className="mt-7 space-y-4">
            {audiences.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <BookOpenCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            to="/programmes"
            className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-emerald-700 hover:text-emerald-600 dark:text-emerald-300"
          >
            Find your programme
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </article>
      </section>

      <PartnersSection compact />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center text-white shadow-2xl sm:px-10 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(16,185,129,0.26),transparent_35%),radial-gradient(circle_at_85%_100%,rgba(245,158,11,0.18),transparent_32%)]" />
          <div className="relative mx-auto max-w-3xl">
            <Building2 className="mx-auto h-10 w-10 text-amber-300" aria-hidden="true" />
            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
              Your next chapter can start here.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Choose a programme that equips you to understand change, manage technology and lead
              innovation with purpose.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/programmes"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                View programmes
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/15"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>

        <details className="mx-auto mt-10 max-w-4xl rounded-xl border border-slate-200/70 bg-white p-5 text-sm dark:border-white/10 dark:bg-white/[0.04]">
          <summary className="cursor-pointer font-bold text-slate-700 dark:text-slate-200">
            Facts and official sources used on this page
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {sources.map((source) => (
              <a
                key={source.href}
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 font-semibold text-emerald-800 hover:bg-emerald-50 dark:bg-white/[0.04] dark:text-emerald-300"
              >
                {source.label}
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </details>
      </section>
    </div>
  );
}
