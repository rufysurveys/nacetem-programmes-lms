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
    imageClassName: 'h-40',
    slotClassName: 'min-w-96',
  },
  {
    name: 'Federal University of Technology, Minna',
    logoUrl: '/images/partners/fut-minna-transparent.png',
    imageClassName: 'h-40',
    slotClassName: 'min-w-96',
  },
  {
    name: 'ARCO Worldwide',
    logoUrl: '/images/partners/arco-worldwide-cropped.png',
    imageClassName:
      'h-44 scale-125 contrast-150 saturate-150 drop-shadow-[0_0_0.8px_rgba(15,23,42,0.85)]',
    slotClassName: 'min-w-[30rem]',
  },
];

type PartnersSectionProps = {
  compact?: boolean;
};

export function PartnersSection({ compact = false }: PartnersSectionProps) {
  return (
    <section className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
              Partners
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Built with a network for technology leadership
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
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
                  className="flex min-h-32 items-start gap-4 rounded border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-950">{partner.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{partner.focus}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {!compact ? (
          <div className="mt-8 overflow-hidden border-y border-brand-900 bg-[linear-gradient(90deg,rgba(88,8,18,0.72),#06342e_18%,#06342e_82%,rgba(88,8,18,0.72))] py-6">
            <div className="partner-marquee flex w-max items-stretch gap-14">
              {[...partnerLogos, ...partnerLogos].map((partner, index) => (
                <article
                  key={`${partner.name}-${index}`}
                  className={`flex ${partner.slotClassName} items-center justify-center px-12 py-8`}
                >
                  <img
                    src={partner.logoUrl}
                    alt={`${partner.name} logo`}
                    className={`${partner.imageClassName} w-full object-contain object-center`}
                  />
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
