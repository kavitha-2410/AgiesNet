import {useEffect, useState} from 'react';
import {Activity, ArrowRight, BellRing, Radar, ScanSearch, ShieldAlert} from 'lucide-react';
import {SERVICES} from '../data/projectData';
import type {NavigateFn, ServiceItem} from '../types';

interface ServicesPageProps {
  onNavigate: NavigateFn;
  initialServiceId?: string;
}

function ServiceIcon({name}: {name: ServiceItem['iconName']}) {
  const props = {className: 'h-5 w-5', 'aria-hidden': true as const};
  switch (name) {
    case 'shield-alert':
      return <ShieldAlert {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'radar':
      return <Radar {...props} />;
    case 'scan-search':
      return <ScanSearch {...props} />;
    case 'bell-ring':
      return <BellRing {...props} />;
  }
}

function getBentoSpan(index: number): string {
  switch (index) {
    case 0:
      return 'lg:col-span-7';
    case 1:
      return 'lg:col-span-5';
    case 2:
      return 'lg:col-span-5';
    case 3:
      return 'lg:col-span-7';
    default:
      return 'lg:col-span-12';
  }
}

export default function ServicesPage({onNavigate, initialServiceId}: ServicesPageProps) {
  const [selectedId, setSelectedId] = useState<string>(() =>
    SERVICES.some((s) => s.id === initialServiceId) && initialServiceId
      ? initialServiceId
      : SERVICES[0].id,
  );

  useEffect(() => {
    if (initialServiceId && SERVICES.some((s) => s.id === initialServiceId)) {
      setSelectedId(initialServiceId);
    }
  }, [initialServiceId]);

  const activeService = SERVICES.find((s) => s.id === selectedId) ?? SERVICES[0];

  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            Core Services · Five Integrated Capabilities
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            Intelligent security services built for continuous protection
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Select any service below to inspect its analytical approach, monitored data inputs, and
            the specific threat classes it is designed to address.
          </p>
        </div>
      </section>

      {/* Asymmetric Bento Grid */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {SERVICES.map((service, idx) => {
            const isSelected = service.id === activeService.id;
            const isWide = idx === 4;
            return (
              <button
                key={service.id}
                id={service.id}
                type="button"
                onClick={() => setSelectedId(service.id)}
                aria-pressed={isSelected}
                className={`surface-panel surface-panel-interactive scroll-mt-24 flex flex-col justify-between rounded-2xl p-7 text-left sm:p-8 ${getBentoSpan(
                  idx,
                )} ${isSelected ? 'glow-ring-active' : ''}`}
              >
                <div className={isWide ? 'grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center' : ''}>
                  <div className={isWide ? 'lg:col-span-5' : ''}>
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs font-medium text-indigo-300">
                        <span className="font-mono tabular-nums">{service.index}</span> ·{' '}
                        {service.category}
                      </p>
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-gradient-to-br from-blue-500/15 to-violet-500/15 text-indigo-200">
                        <ServiceIcon name={service.iconName} />
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-semibold text-white">
                      {service.title}
                    </h2>
                  </div>

                  <div className={isWide ? 'lg:col-span-7' : ''}>
                    <p className={`${isWide ? 'mt-0' : 'mt-3'} text-sm leading-relaxed text-slate-300 sm:text-base`}>
                      {service.summary}
                    </p>
                    <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300">
                      {isSelected ? 'Showing specification below' : 'Inspect specification'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Service Specification (clean hairline editorial panel, no nested boxes) */}
        <div
          className="mt-16 border-t hairline-divider pt-12"
          aria-live="polite"
        >
          <p className="text-xs font-medium text-indigo-300">
            Selected Service Specification · <span className="font-mono tabular-nums">{activeService.index}</span> / 05
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-white">
            {activeService.title}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
            {activeService.description}
          </p>

          <div className="mt-10 grid grid-cols-1 gap-10 border-t hairline-divider pt-8 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Analytical Approach</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {activeService.approach}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Monitored Inputs</h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                {activeService.monitoredInputs.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Key Threats Addressed</h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                {activeService.threatsAddressed.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:px-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              See how these services apply to real sectors
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Explore dedicated protection scenarios for Government, Banking, and Healthcare.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('domains')}
            className="btn-primary-cyber inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Domains
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
