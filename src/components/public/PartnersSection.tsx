import { Building2, Handshake, Landmark, Microscope } from 'lucide-react';

const partners = [
  { name: 'Government Agencies', focus: 'Policy and public-sector innovation', icon: Landmark },
  { name: 'Universities', focus: 'Academic pathways and faculty expertise', icon: Building2 },
  { name: 'Research Institutes', focus: 'Applied science and technology transfer', icon: Microscope },
  { name: 'Industry Partners', focus: 'Professional practice and workplace insight', icon: Handshake },
];

const partnerLogos = [
  {
    name: 'Obafemi Awolowo University',
    logoUrl: '/images/partners/oau-logo-transparent.png',
  },
  {
    name: 'Federal University of Technology, Minna',
    logoUrl: '/images/partners/fut-minna-transparent.png',
  },
  {
    name: 'ARCO Worldwide',
    logoUrl: '/images/partners/arco-worldwide-carousel.png',
    isWide: true,
  },
  {
    name: 'Lagos State University of Science and Technology',
    logoUrl: '/images/partners/lasutech.png',
    isLarge: true,
  },
];

type PartnersSectionProps = {
  compact?: boolean;
};

export function PartnersSection({ compact = false }: PartnersSectionProps) {
  return (
    <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
              Partners
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950 dark:text-white">
              Built with a network for technology leadership
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
              NACETEM works across public institutions, academia, research, and industry to keep
              programme delivery connected to real development priorities.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {partners.map((partner) => {
              const Icon = partner.icon;

              return (
                <article
                  key={partner.name}
                  className="flex min-h-32 items-start gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-emerald-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {partner.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {partner.focus}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {!compact ? (
          <div className="partner-carousel mt-8 overflow-hidden py-8">
            <div className="partner-marquee flex w-max items-center">
              {[0, 1].map((groupIndex) => (
                <div
                  key={groupIndex}
                  className="grid min-w-[100vw] grid-cols-4 place-items-center gap-8 px-6 sm:min-w-[48rem] sm:gap-16 sm:px-10 lg:min-w-[80rem] lg:gap-28 lg:px-16"
                  aria-hidden={groupIndex === 1}
                >
                  {partnerLogos.map((partner) => (
                    <article
                      key={`${partner.name}-${groupIndex}`}
                      className="group flex h-24 w-24 items-center justify-center p-1 transition-transform duration-300 hover:-translate-y-1 sm:h-28 sm:w-32"
                    >
                      <img
                        src={partner.logoUrl}
                        alt={`${partner.name} logo`}
                        className={`object-contain object-center drop-shadow-[0_2px_2px_rgba(15,23,42,0.08)] transition-transform duration-300 group-hover:scale-105 ${
                          'isWide' in partner && partner.isWide
                            ? 'h-[5.2rem] w-[8.45rem] sm:h-[6.5rem] sm:w-[10.15rem]'
                            : 'isLarge' in partner && partner.isLarge
                              ? 'h-[6.75rem] w-[8.45rem] sm:h-[8.45rem] sm:w-[10.15rem]'
                              : 'h-[5.2rem] w-[6.5rem] sm:h-[6.5rem] sm:w-[7.8rem]'
                        }`}
                      />
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
