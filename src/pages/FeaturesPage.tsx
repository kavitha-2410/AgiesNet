import {useState} from 'react';
import {ArrowRight, BrainCircuit, Lock, Scale, UserX} from 'lucide-react';
import {FEATURES} from '../data/projectData';
import type {DefenseStageId, FeatureItem, NavigateFn} from '../types';

interface FeaturesPageProps {
  onNavigate: NavigateFn;
}

const STAGE_FILTERS: {id: 'all' | DefenseStageId; label: string}[] = [
  {id: 'all', label: 'All Features'},
  {id: 'preventive', label: 'Preventive'},
  {id: 'detective', label: 'Detective'},
  {id: 'analytical', label: 'Analytical'},
  {id: 'protective', label: 'Protective'},
];

function FeatureIcon({name}: {name: FeatureItem['iconName']}) {
  const props = {className: 'h-5 w-5', 'aria-hidden': true as const};
  switch (name) {
    case 'brain-circuit':
      return <BrainCircuit {...props} />;
    case 'user-x':
      return <UserX {...props} />;
    case 'scale':
      return <Scale {...props} />;
    case 'lock':
      return <Lock {...props} />;
  }
}

export default function FeaturesPage({onNavigate}: FeaturesPageProps) {
  const [stageFilter, setStageFilter] = useState<'all' | DefenseStageId>('all');

  const visibleFeatures =
    stageFilter === 'all' ? FEATURES : FEATURES.filter((f) => f.stage === stageFilter);

  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            Key Features · Four-Stage Defense Lifecycle
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            Core capabilities engineered for proactive security
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Four focused capabilities operate together across the defense lifecycle—anticipating
            exposure, spotting unauthorized access, quantifying risk, and safeguarding critical
            records.
          </p>

          {/* Interactive lifecycle stage filter */}
          <div
            role="tablist"
            aria-label="Filter features by defense stage"
            className="mt-8 inline-flex flex-wrap items-center gap-1 rounded-xl border hairline-divider bg-[#0a1226] p-1"
          >
            {STAGE_FILTERS.map((filter) => {
              const active = stageFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStageFilter(filter.id)}
                  className={`min-h-10 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div
          className={`grid grid-cols-1 gap-8 ${
            visibleFeatures.length === 1 ? 'max-w-3xl' : 'md:grid-cols-2'
          }`}
        >
          {visibleFeatures.map((feature) => (
            <article
              key={feature.id}
              className="surface-panel surface-panel-interactive flex flex-col justify-between rounded-2xl p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-medium text-indigo-300">
                    <span className="font-mono tabular-nums">{feature.index}</span> ·{' '}
                    {feature.stageLabel}
                  </p>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-gradient-to-br from-blue-500/15 to-violet-500/15 text-indigo-200">
                    <FeatureIcon name={feature.iconName} />
                  </span>
                </div>

                <h2 className="mt-6 font-display text-2xl font-semibold text-white">
                  {feature.title}
                </h2>
                <p className="mt-3 text-base font-medium leading-relaxed text-slate-200">
                  {feature.summary}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{feature.detail}</p>
              </div>

              <div className="mt-8 border-t hairline-divider pt-6">
                <h3 className="text-xs font-semibold text-slate-100">Key Capabilities</h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                  {feature.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How the Four Features Sequence Together */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-300">Defense-in-Depth Sequence</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
              How all four features reinforce one another
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t hairline-divider pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, idx) => (
              <div key={feature.id}>
                <p className="font-mono text-xs text-indigo-300 tabular-nums">
                  Stage 0{idx + 1} · {feature.stage.charAt(0).toUpperCase() + feature.stage.slice(1)}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {idx === 0 && 'Detects early warning precursors before an active breach begins.'}
                  {idx === 1 && 'Catches misused credentials and unauthorized access as it occurs.'}
                  {idx === 2 && 'Ranks the severity of each finding using real asset sensitivity.'}
                  {idx === 3 && 'Supports timely holds, integrity checks, and tamper-evident logs.'}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="btn-primary-cyber inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
            >
              See the Complete Flowchart
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
