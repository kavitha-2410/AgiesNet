import {ArrowRight} from 'lucide-react';
import WorkflowFlowchart from '../components/WorkflowFlowchart';
import type {NavigateFn} from '../types';

interface HowItWorksPageProps {
  onNavigate: NavigateFn;
}

const PHASE_NOTES = [
  {
    index: '01',
    title: 'Non-Intrusive Observation',
    description:
      'Events are ingested in read-only mode so existing government, banking, and healthcare portals stay responsive without service interruption.',
  },
  {
    index: '02',
    title: 'Privacy-Aware Preparation',
    description:
      'Sensitive citizen, account, and patient fields are masked or tokenized during preprocessing prior to feature engineering.',
  },
  {
    index: '03',
    title: 'Explainable Escalation',
    description:
      'Every alert raised past the decision gate includes the contributing anomaly signals so administrators understand why action is advised.',
  },
  {
    index: '04',
    title: 'Continuous Refinement',
    description:
      'Confirmed incident reviews and false-positive determinations cycle back to sharpen future detection models over time.',
  },
];

export default function HowItWorksPage({onNavigate}: HowItWorksPageProps) {
  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            How It Works · End-to-End Project Workflow
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            Complete system workflow from raw logs to protected records
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Trace how institutional activity moves through ingestion, preprocessing, feature
            extraction, parallel AI analysis models, the risk decision gate, alerting, and
            continuous model feedback.
          </p>
        </div>
      </section>

      {/* Interactive Flowchart */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <WorkflowFlowchart />
      </section>

      {/* Design Principles Behind the Workflow */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-300">Architectural Principles</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
              Core qualities guiding every stage
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PHASE_NOTES.map((note) => (
              <div key={note.index} className="border-t hairline-divider pt-5">
                <p className="font-mono text-xs text-indigo-300 tabular-nums">{note.index}.</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">{note.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{note.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA to Contact */}
      <section className="border-t hairline-divider">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Have questions about our project architecture?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Meet the final-year project team and send an inquiry through our contact page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="btn-primary-cyber inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          >
            Contact the Team
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
