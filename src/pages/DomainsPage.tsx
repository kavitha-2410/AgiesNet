import {useEffect, useState} from 'react';
import {ArrowRight, Building2, HeartPulse, Landmark} from 'lucide-react';
import IllustrationFrame from '../components/IllustrationFrame';
import {DOMAINS} from '../data/projectData';
import type {DomainId, NavigateFn} from '../types';

interface DomainsPageProps {
  onNavigate: NavigateFn;
  initialDomain?: string;
}

const VALID_DOMAINS: ReadonlySet<string> = new Set(['government', 'banking', 'healthcare']);

function DomainIcon({id}: {id: DomainId}) {
  const props = {className: 'h-4 w-4', 'aria-hidden': true as const};
  switch (id) {
    case 'government':
      return <Landmark {...props} />;
    case 'banking':
      return <Building2 {...props} />;
    case 'healthcare':
      return <HeartPulse {...props} />;
  }
}

export default function DomainsPage({onNavigate, initialDomain}: DomainsPageProps) {
  const [activeJump, setActiveJump] = useState<DomainId>(() =>
    initialDomain && VALID_DOMAINS.has(initialDomain) ? (initialDomain as DomainId) : 'government',
  );

  useEffect(() => {
    if (initialDomain && VALID_DOMAINS.has(initialDomain)) {
      setActiveJump(initialDomain as DomainId);
    }
  }, [initialDomain]);

  const scrollToDomain = (id: DomainId) => {
    setActiveJump(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            Application Domains · Three Critical Sectors
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            Sector-specific protection where record integrity matters most
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Rather than treating every organization identically, our project tailors monitoring
            indicators to the specific workflows and threats inside Government, Banking, and
            Healthcare environments.
          </p>

          {/* Interactive quick-jump section controls */}
          <div
            role="navigation"
            aria-label="Jump to domain section"
            className="mt-8 inline-flex flex-wrap items-center gap-1 rounded-xl border hairline-divider bg-[#0a1226] p-1"
          >
            {DOMAINS.map((domain) => {
              const active = activeJump === domain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => scrollToDomain(domain.id)}
                  className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <DomainIcon id={domain.id} />
                  {domain.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Separate Full-Width Domain Sections */}
      {DOMAINS.map((domain, idx) => {
        const isReversed = idx % 2 === 1;
        const isTinted = idx % 2 === 1;
        return (
          <section
            key={domain.id}
            id={domain.id}
            aria-labelledby={`heading-${domain.id}`}
            className={`scroll-mt-20 border-b hairline-divider ${
              isTinted ? 'bg-[#070d1c]/75' : 'bg-transparent'
            }`}
          >
            <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
              {/* Top 2-column balanced split */}
              <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                <div
                  className={`flex flex-col justify-center lg:col-span-6 ${
                    isReversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-indigo-300">
                    <DomainIcon id={domain.id} />
                    <span>
                      Domain <span className="font-mono tabular-nums">{domain.index}</span> ·{' '}
                      {domain.sector}
                    </span>
                  </div>

                  <h2
                    id={`heading-${domain.id}`}
                    className="mt-4 font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl"
                  >
                    {domain.label}
                  </h2>

                  <p className="mt-2 font-display text-lg font-medium text-slate-200">
                    {domain.headline}
                  </p>

                  <p className="mt-4 text-base leading-relaxed text-slate-300">{domain.overview}</p>
                </div>

                <div
                  className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <IllustrationFrame
                    src={domain.imageSrc}
                    alt={domain.imageAlt}
                    aspectClass="aspect-video lg:aspect-auto lg:h-full lg:min-h-[21rem]"
                    fallbackLabel={`${domain.label} Security Illustration`}
                  />
                </div>
              </div>

              {/* Two dedicated protection pillars for this domain */}
              <div className="mt-14 grid grid-cols-1 gap-10 border-t hairline-divider pt-12 lg:grid-cols-2 lg:gap-14">
                {domain.pillars.map((pillar, pillarIdx) => (
                  <div key={pillar.title} className="flex flex-col">
                    <p className="font-mono text-xs text-indigo-300 tabular-nums">
                      {domain.index}.{pillarIdx + 1} · Primary Use Case
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                      {pillar.title}
                    </h3>

                    <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-300">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-100">Core Risk</h4>
                        <p className="mt-1.5">{pillar.risk}</p>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-100">
                          How the System Protects It
                        </h4>
                        <p className="mt-1.5">{pillar.protection}</p>
                      </div>

                      <div className="border-t hairline-divider pt-4">
                        <h4 className="text-xs font-semibold text-slate-100">
                          Key Indicators Monitored
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {pillar.indicators.map((indicator) => (
                            <li key={indicator} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400"
                              />
                              <span>{indicator}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Next Step Band */}
      <section className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center sm:px-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Explore the core technical features behind these safeguards
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Review AI threat prediction, unauthorized access detection, risk analysis, and data
            protection.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('features')}
          className="btn-primary-cyber inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
        >
          View Features
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
