import {
  Award,
  BookOpenCheck,
  BriefcaseBusiness,
  ExternalLink,
  FlaskConical,
  Globe2,
  GraduationCap,
  Leaf,
  Lightbulb,
  Play,
} from 'lucide-react';
import kazeemAbubakarPhoto from '../../assets/facilitators/kazeem-abubakar.jpg';

const expertise = [
  'Nanoparticle development and functionalization',
  'Targeted drug-delivery systems',
  'Biomedical device development',
  'Materials characterization',
  'Polymer tissue-engineering structures',
  'Research and project management',
];

const careerHighlights = [
  {
    period: '2023 — present',
    role: 'Director General / CEO',
    organization: 'National Centre for Technology Management (NACETEM)',
  },
  {
    period: '2015 — 2023',
    role: 'Director of Research',
    organization: 'Sheda Science and Technology Complex (SHESTCO)',
  },
  {
    period: '2013 — present',
    role: 'Co-Centre Leader / Visiting Director',
    organization: 'Pan African Materials Institute, AUST',
  },
];

const education = [
  'Postdoctoral Research Associate — Himeji Institute of Technology, Japan',
  'PhD, Food Science and Technology — Universiti Sains Malaysia',
  'MSc, Biochemistry — University of Lagos',
  'BSc, Biochemistry — University of Lagos',
];

const marufExpertise = [
  'Low-carbon innovation pathways',
  'Climate-resilient development',
  'Climate change policy',
  'Technological change',
  'Environmental sustainability',
  'Technology management education',
];

const rachaelExpertise = [
  'Science, technology and innovation policy',
  'Sustainable development practice',
  'Biochemistry and molecular biology',
  'Policy-oriented research',
  'Technology management',
  'Research project coordination',
];

const calebExpertise = [
  'Entrepreneurship and innovation management',
  'Strategic management',
  'Intellectual property',
  'Business development',
  'Science-to-business linkages',
  'Technology management',
];

const kazeemExpertise = [
  'Materials engineering and characterization',
  'Mechanical engineering',
  'Science, technology and innovation policy',
  'Recycling and circular waste management',
  'Technology and innovation management',
  'Research methodology',
];

export function FacilitatorsPage() {
  return (
    <div className="bg-transparent">
      <section className="relative isolate overflow-hidden border-b border-slate-200/70 dark:border-white/10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_15%,rgba(245,158,11,0.16),transparent_28%),radial-gradient(circle_at_15%_20%,rgba(16,185,129,0.18),transparent_34%),linear-gradient(135deg,#f8fafc,#e8f3ef)] dark:bg-[radial-gradient(circle_at_85%_15%,rgba(245,158,11,0.12),transparent_28%),radial-gradient(circle_at_15%_20%,rgba(16,185,129,0.18),transparent_34%),linear-gradient(135deg,#0b0f19,#082c29)]" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[0.84fr_1.16fr] lg:items-center lg:px-8 lg:py-20">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-400/25 to-amber-300/25 blur-2xl" />
            <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/60 p-2 shadow-[0_30px_80px_rgba(15,23,42,0.18)] backdrop-blur dark:border-white/10 dark:bg-white/5">
              <img
                src="/images/8J5A0040.JPG"
                alt="Dr. Olushola Segun Odusanya"
                className="aspect-[4/5] w-full rounded-[1.55rem] object-cover object-top"
              />
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/80 bg-emerald-50/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Meet our facilitators
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.035em] text-slate-950 dark:text-white sm:text-5xl">
              Dr. Olushola Segun Odusanya
            </h1>
            <p className="mt-3 text-lg font-bold text-emerald-700 dark:text-emerald-300">
              Director General / CEO, NACETEM
            </p>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200">
              A materials scientist, research leader, and visiting associate professor whose work
              connects biotechnology, engineering, innovation policy, and the commercial
              application of research. He leads NACETEM’s drive to strengthen technology
              management and digitise public-sector operations.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                ['2', 'US patents'],
                ['$10m+', 'Grants managed'],
                ['20+ years', 'Research leadership'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/70 bg-white/60 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
                  <p className="text-2xl font-extrabold text-slate-950 dark:text-white">{value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
        <div className="space-y-8">
          <article className="surface-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-extrabold">Areas of expertise</h2>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {expertise.map((item) => (
                <span key={item} className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                  {item}
                </span>
              ))}
            </div>
          </article>

          <article className="surface-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <BriefcaseBusiness className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              <h2 className="text-2xl font-extrabold">Leadership journey</h2>
            </div>
            <div className="mt-6 space-y-6 border-l-2 border-emerald-200 pl-6 dark:border-emerald-500/30">
              {careerHighlights.map((item) => (
                <div key={`${item.period}-${item.role}`} className="relative">
                  <span className="absolute -left-[1.93rem] top-1.5 h-3 w-3 rounded-full bg-emerald-600 ring-4 ring-emerald-100 dark:bg-emerald-400 dark:ring-emerald-500/15" />
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">{item.period}</p>
                  <h3 className="mt-1 text-lg font-extrabold">{item.role}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.organization}</p>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="space-y-8">
          <article className="overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.18)] dark:border-white/10">
            <div className="relative grid aspect-video place-items-center bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.22),transparent_45%),linear-gradient(135deg,#0f172a,#082c29)] px-8 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur">
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              </span>
              <div className="absolute inset-x-6 bottom-6">
                <p className="text-lg font-extrabold text-white">Facilitator introduction</p>
                <p className="mt-1 text-sm text-slate-300">Video coming soon</p>
              </div>
            </div>
          </article>

          <article className="surface-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <h2 className="text-2xl font-extrabold">Education</h2>
            </div>
            <ul className="mt-5 space-y-4">
              {education.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-emerald-300/60 bg-emerald-50 p-6 dark:border-emerald-400/20 dark:bg-emerald-500/10">
            <h2 className="text-lg font-extrabold">Research profile</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Explore Dr. Odusanya’s research identity and published work.
            </p>
            <a
              href="https://orcid.org/0000-0002-5201-0919"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-600 dark:text-emerald-200"
            >
              View ORCID profile
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white/45 dark:border-white/10 dark:bg-white/[0.025]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-blue-400/20 to-emerald-300/25 blur-2xl" />
              <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.15)] dark:border-white/10 dark:bg-white/5">
                <img
                  src="/images/facilitators/maruf-sanni.png"
                  alt="Dr. Maruf Sanni"
                  className="aspect-[4/5] w-full rounded-[1.55rem] object-cover object-top"
                />
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-blue-800 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200">
                <Leaf className="h-4 w-4" aria-hidden="true" />
                Innovation &amp; sustainability
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl">
                Dr. Maruf Sanni
              </h2>
              <p className="mt-3 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                Deputy Director of Research, NACETEM
              </p>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200">
                Dr. Sanni studies economic activity at the intersection of technological change
                and environmental sustainability. His research advances low-carbon innovation,
                climate-resilient development, and effective climate policy for sustainable
                growth.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  ['PhD', 'Public Policy'],
                  ['MSCA', 'Postdoctoral Fellow'],
                  ['Horizon Europe', 'Nigeria contact point'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
                    <p className="text-xl font-extrabold text-slate-950 dark:text-white">{value}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1fr]">
            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <FlaskConical className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Research focus</h3>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {marufExpertise.map((item) => (
                  <span key={item} className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-7 rounded-2xl border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Current leadership</p>
                <p className="mt-2 font-extrabold text-slate-900 dark:text-white">
                  Head, Technology Management Education and Training Department, NACETEM
                </p>
              </div>
            </article>

            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Globe2 className="h-6 w-6 text-blue-700 dark:text-blue-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">International experience</h3>
              </div>
              <ul className="mt-6 space-y-5">
                {[
                  'Marie Skłodowska-Curie Actions Postdoctoral Fellow at the European Institute of Economics and the Environment, Milan, Italy',
                  'Research Fellow at the United Nations University Institute for Natural Resources in Africa, Accra, Ghana',
                  'Research Fellow at the International Centre for Science and High Technology of UNIDO, Trieste, Italy',
                  'Home-based intern with the UNDP Climate Change Adaptation Facility',
                  'PhD in Public Policy from the University of KwaZulu-Natal, Durban, South Africa',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.16)] dark:border-white/10">
            <div className="relative grid min-h-64 place-items-center bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.2),transparent_42%),linear-gradient(135deg,#0f172a,#0b3b36)] px-8 py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur">
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              </span>
              <div className="mt-5">
                <p className="text-lg font-extrabold text-white">Meet Dr. Maruf Sanni</p>
                <p className="mt-1 text-sm text-slate-300">Facilitator video coming soon</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(139,92,246,0.1),transparent_30%),radial-gradient(circle_at_85%_75%,rgba(16,185,129,0.12),transparent_34%)]" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-violet-800 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-200">
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                Policy research &amp; sustainable development
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl">
                Dr. Rachael Aderonke Ayo-Lawal
              </h2>
              <p className="mt-3 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                Deputy Director of Research, NACETEM
              </p>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200">
                A seasoned policy researcher whose work bridges biochemistry, sustainable
                development, and science, technology and innovation policy. Since joining NACETEM
                in 2010, she has contributed to policy-oriented studies and coordinated research
                projects of national and international relevance.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  ['PhD', 'Biochemistry & molecular biology'],
                  ['20', 'Peer-reviewed articles'],
                  ['Since 2010', 'Serving at NACETEM'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
                    <p className="text-xl font-extrabold text-slate-950 dark:text-white">{value}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 relative mx-auto w-full max-w-md lg:order-2">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-violet-400/20 to-emerald-300/25 blur-2xl" />
              <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.15)] dark:border-white/10 dark:bg-white/5">
                <img
                  src="/images/facilitators/rachael-ayo-lawal.jpeg"
                  alt="Dr. Rachael Aderonke Ayo-Lawal"
                  className="aspect-[4/5] w-full rounded-[1.55rem] object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <FlaskConical className="h-6 w-6 text-violet-700 dark:text-violet-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Areas of expertise</h3>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {rachaelExpertise.map((item) => (
                  <span key={item} className="rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-800 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-200">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-7 rounded-2xl border border-violet-200/70 bg-violet-50/70 p-5 dark:border-violet-400/15 dark:bg-violet-500/[0.08]">
                <p className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">Research contribution</p>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  Contributor to and coordinator of policy research projects supported by the
                  Federal Government of Nigeria and international partners, including the African
                  Centre for Technology Studies.
                </p>
              </div>
            </article>

            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Education</h3>
              </div>
              <ul className="mt-6 space-y-5">
                {[
                  'PhD in Biochemistry and Molecular Biology — Obafemi Awolowo University, Ile-Ife',
                  'Master’s degree in Sustainable Development Practice',
                  'Postgraduate Diploma in Technology Management — NACETEM',
                  'MSc in Biochemistry',
                  'BSc in Biochemistry',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.16)] dark:border-white/10">
            <div className="relative grid min-h-64 place-items-center bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.2),transparent_42%),linear-gradient(135deg,#0f172a,#12352f)] px-8 py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur">
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              </span>
              <div className="mt-5">
                <p className="text-lg font-extrabold text-white">Meet Dr. Rachael Ayo-Lawal</p>
                <p className="mt-1 text-sm text-slate-300">Facilitator video coming soon</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="border-t border-slate-200/70 bg-white/45 dark:border-white/10 dark:bg-white/[0.025]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-amber-400/20 to-emerald-300/25 blur-2xl" />
              <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.15)] dark:border-white/10 dark:bg-white/5">
                <img
                  src="/images/facilitators/caleb-adelowo.webp"
                  alt="Dr. Caleb Muyiwa Adelowo"
                  className="aspect-[4/5] w-full rounded-[1.55rem] object-cover object-center"
                />
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                Innovation management &amp; enterprise
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl">
                Dr. Caleb Muyiwa Adelowo
              </h2>
              <p className="mt-3 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                Deputy Director of Research, NACETEM
              </p>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200">
                Dr. Adelowo is a technology-management researcher and educator focused on closing
                innovation gaps and strengthening the connection between science and business in
                developing economies. He teaches entrepreneurship, innovation management,
                strategy, intellectual property, and business development.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  ['PhD', 'Technology Management'],
                  ['Research', 'Science-to-business links'],
                  ['Teaching', 'Innovation & enterprise'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
                    <p className="text-xl font-extrabold text-slate-950 dark:text-white">{value}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Teaching &amp; research</h3>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {calebExpertise.map((item) => (
                  <span key={item} className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-7 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-400/15 dark:bg-amber-500/[0.08]">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Research mission</p>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  Bridging innovation gaps and connecting scientific knowledge to viable business
                  activity in developing countries.
                </p>
              </div>
            </article>

            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Education &amp; profiles</h3>
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                PhD in Technology Management from the African Institute for Science Policy and
                Innovation, Obafemi Awolowo University, Nigeria.
              </p>
              <div className="mt-6 grid gap-3">
                {[
                  ['ORCID', 'https://orcid.org/0000-0002-4578-5708'],
                  ['ResearchGate', 'https://www.researchgate.net/profile/Caleb_Adelowo2'],
                  ['Google Scholar', 'https://scholar.google.com/citations?user=z0VCmGAAAAAJ&hl=en&oi=ao'],
                ].map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/30 dark:hover:text-emerald-300"
                  >
                    {label}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </article>
          </div>

          <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.16)] dark:border-white/10">
            <div className="relative grid min-h-64 place-items-center bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.2),transparent_42%),linear-gradient(135deg,#0f172a,#12352f)] px-8 py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur">
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              </span>
              <div className="mt-5">
                <p className="text-lg font-extrabold text-white">Meet Dr. Caleb Adelowo</p>
                <p className="mt-1 text-sm text-slate-300">Facilitator video coming soon</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="relative isolate overflow-hidden border-t border-slate-200/70 dark:border-white/10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_25%,rgba(14,165,233,0.12),transparent_32%),radial-gradient(circle_at_85%_75%,rgba(16,185,129,0.12),transparent_34%)]" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-sky-800 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-200">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                Materials engineering &amp; STI policy
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl">
                Dr. Abubakar Kazeem
              </h2>
              <p className="mt-3 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                Assistant Director (Research) &amp; Head, Science Policy and Innovation Studies, NACETEM
              </p>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200">
                A mechanical and materials engineer whose work connects materials characterization,
                recycling, technology management, and science and innovation policy. He also serves
                as an adjunct lecturer in Mechanical Engineering at the University of Abuja and
                supports the development of researchers and technology-management professionals.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  ['20 years', 'Combined experience'],
                  ['40+', 'Research publications'],
                  ['10+', 'Postgraduate students supervised'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
                    <p className="text-xl font-extrabold text-slate-950 dark:text-white">{value}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 relative mx-auto w-full max-w-md lg:order-2">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-sky-400/20 to-emerald-300/25 blur-2xl" />
              <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.15)] dark:border-white/10 dark:bg-white/5">
                <img
                  src={kazeemAbubakarPhoto}
                  alt="Dr. Abubakar Kazeem"
                  className="aspect-[4/5] w-full rounded-[1.55rem] object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <FlaskConical className="h-6 w-6 text-sky-700 dark:text-sky-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Areas of expertise</h3>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {kazeemExpertise.map((item) => (
                  <span key={item} className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-7 rounded-2xl border border-sky-200/70 bg-sky-50/70 p-5 dark:border-sky-400/15 dark:bg-sky-500/[0.08]">
                <p className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">Research innovation</p>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  Initiated research that converts recycled beverage cans into new 7xxx aluminium
                  alloys for automotive applications, linking advanced materials research with
                  circular-economy solutions.
                </p>
              </div>
            </article>

            <article className="surface-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                <h3 className="text-2xl font-extrabold">Education &amp; teaching</h3>
              </div>
              <ul className="mt-6 space-y-5">
                {[
                  'PhD in Mechanical Engineering — Universiti Tun Hussein Onn Malaysia',
                  'MEng in Mechanical Engineering — University of Agriculture, Makurdi',
                  'Postgraduate Diploma in Technology Management — NACETEM',
                  'BEng in Mechanical Engineering — University of Maiduguri',
                  'Lecturer in engineering management, mechanics, economics, research methodology, and technology management',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.16)] dark:border-white/10">
            <div className="relative grid min-h-64 place-items-center bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.2),transparent_42%),linear-gradient(135deg,#0f172a,#0b3b36)] px-8 py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur">
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              </span>
              <div className="mt-5">
                <p className="text-lg font-extrabold text-white">Meet Dr. Abubakar Kazeem</p>
                <p className="mt-1 text-sm text-slate-300">Facilitator video coming soon</p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
