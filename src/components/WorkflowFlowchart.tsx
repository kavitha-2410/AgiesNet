import {useState} from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Database,
  Filter,
  GitBranch,
  Radar,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {WORKFLOW_STAGES} from '../data/projectData';
import type {DomainId, WorkflowStage} from '../types';

const DOMAIN_TABS: {id: DomainId; label: string}[] = [
  {id: 'government', label: 'Government'},
  {id: 'banking', label: 'Banking'},
  {id: 'healthcare', label: 'Healthcare'},
];

const STAGE_MAP = Object.fromEntries(WORKFLOW_STAGES.map((stage) => [stage.id, stage])) as Record<
  string,
  WorkflowStage
>;

function getStageIcon(id: string) {
  switch (id) {
    case 'collection':
      return Database;
    case 'preprocessing':
      return Filter;
    case 'features':
      return SlidersHorizontal;
    case 'anomaly-model':
      return Radar;
    case 'threat-model':
      return ShieldAlert;
    case 'fraud-model':
      return ScanSearch;
    case 'decision':
      return GitBranch;
    case 'baseline-log':
      return CheckCircle2;
    case 'alerting':
      return BellRing;
    case 'response':
      return ShieldCheck;
    default:
      return Activity;
  }
}

interface NodeButtonProps {
  stage: WorkflowStage;
  isSelected: boolean;
  onSelect: (id: string) => void;
  tone?: 'default' | 'branch' | 'benign' | 'alert';
}

function NodeButton({stage, isSelected, onSelect, tone = 'default'}: NodeButtonProps) {
  const Icon = getStageIcon(stage.id);

  const iconToneClass =
    tone === 'benign'
      ? 'text-sky-300 bg-sky-500/12 border-sky-400/25'
      : tone === 'alert'
        ? 'text-violet-300 bg-violet-500/14 border-violet-400/30'
        : tone === 'branch'
          ? 'text-indigo-300 bg-indigo-500/14 border-indigo-400/30'
          : 'text-blue-300 bg-blue-500/12 border-blue-400/25';

  return (
    <button
      type="button"
      onClick={() => onSelect(stage.id)}
      aria-pressed={isSelected}
      className={`surface-panel surface-panel-interactive group flex w-full flex-col rounded-xl p-4 text-left ${
        isSelected ? 'glow-ring-active' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs font-medium text-indigo-300 tabular-nums">
          Step {stage.stepNumber}
        </span>
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconToneClass}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <h3 className="mt-3 font-display text-base font-semibold leading-snug text-white">
        {stage.shortTitle}
      </h3>
      <p className="mt-1 text-xs text-slate-400">{stage.role}</p>
    </button>
  );
}

export default function WorkflowFlowchart() {
  const [selectedId, setSelectedId] = useState<string>('collection');
  const [activeDomain, setActiveDomain] = useState<DomainId>('government');

  const selectedStage = STAGE_MAP[selectedId] ?? WORKFLOW_STAGES[0];
  const selectedIndex = WORKFLOW_STAGES.findIndex((s) => s.id === selectedStage.id);

  const isTopToBranchActive =
    selectedId === 'features' ||
    selectedId === 'anomaly-model' ||
    selectedId === 'threat-model' ||
    selectedId === 'fraud-model';

  const isBranchToDecisionActive =
    selectedId === 'anomaly-model' ||
    selectedId === 'threat-model' ||
    selectedId === 'fraud-model' ||
    selectedId === 'decision';

  const isBenignActive = selectedId === 'decision' || selectedId === 'baseline-log';
  const isAlertActive =
    selectedId === 'decision' || selectedId === 'alerting' || selectedId === 'response';
  const isFeedbackActive = selectedId === 'response';

  const handleStepDelta = (delta: number) => {
    const nextIndex = (selectedIndex + delta + WORKFLOW_STAGES.length) % WORKFLOW_STAGES.length;
    setSelectedId(WORKFLOW_STAGES[nextIndex].id);
  };

  return (
    <div>
      {/* Quick stage step guidance */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-300">
          Select any stage in the flowchart to inspect its inputs, logic, outputs, and domain
          example below.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleStepDelta(-1)}
            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border hairline-divider bg-[#0b1224] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-400/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous Step
          </button>
          <button
            type="button"
            onClick={() => handleStepDelta(1)}
            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border hairline-divider bg-[#0b1224] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-400/50 hover:text-white"
          >
            Next Step
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* DESKTOP / LARGE FLOWCHART (exact 3-column aligned SVG connectors) */}
      <div className="hidden lg:block" role="region" aria-label="Interactive project workflow flowchart">
        {/* Phase label */}
        <p className="mb-3 px-4 text-xs font-medium text-slate-400">
          Phase 1 · Ingestion and Signal Preparation
        </p>

        {/* Row 1: 01 -> 02 -> 03 */}
        <div className="relative grid grid-cols-3 items-center">
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP.collection}
              isSelected={selectedId === 'collection'}
              onSelect={setSelectedId}
            />
          </div>
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP.preprocessing}
              isSelected={selectedId === 'preprocessing'}
              onSelect={setSelectedId}
            />
          </div>
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP.features}
              isSelected={selectedId === 'features'}
              onSelect={setSelectedId}
            />
          </div>

          {/* Horizontal connectors between row 1 nodes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <ArrowRight
              className={`h-5 w-5 transition-colors ${
                selectedId === 'collection' || selectedId === 'preprocessing'
                  ? 'text-blue-400'
                  : 'text-slate-500'
              }`}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <ArrowRight
              className={`h-5 w-5 transition-colors ${
                selectedId === 'preprocessing' || selectedId === 'features'
                  ? 'text-indigo-400'
                  : 'text-slate-500'
              }`}
            />
          </div>
        </div>

        {/* SVG Bus 1: Column 3 (x=750) fans out to all 3 parallel AI branches (x=150, 450, 750) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 72"
          className="h-18 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="busGrad1" x1="150" y1="0" x2="750" y2="72" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60A5FA" />
              <stop offset="0.5" stopColor="#818CF8" />
              <stop offset="1" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          {/* Base connectors */}
          <path
            d="M 750 0 L 750 34 L 150 34 L 150 72 M 450 34 L 450 72 M 750 34 L 750 72"
            fill="none"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
          {/* Animated active overlay */}
          {isTopToBranchActive && (
            <path
              d="M 750 0 L 750 34 L 150 34 L 150 72 M 450 34 L 450 72 M 750 34 L 750 72"
              fill="none"
              stroke="url(#busGrad1)"
              strokeWidth="2.2"
              className="animate-flow-line"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {/* Crisp arrowheads */}
          <polygon points="150,72 145,62 155,62" fill={isTopToBranchActive ? '#60A5FA' : '#64748b'} />
          <polygon points="450,72 445,62 455,62" fill={isTopToBranchActive ? '#818CF8' : '#64748b'} />
          <polygon points="750,72 745,62 755,62" fill={isTopToBranchActive ? '#A78BFA' : '#64748b'} />
        </svg>

        {/* Phase 2 label */}
        <p className="mb-3 px-4 text-xs font-medium text-indigo-300">
          Phase 2 · Parallel AI and Machine Learning Analysis Engine
        </p>

        {/* Row 2: 04a | 04b | 04c */}
        <div className="grid grid-cols-3 items-stretch">
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP['anomaly-model']}
              isSelected={selectedId === 'anomaly-model'}
              onSelect={setSelectedId}
              tone="branch"
            />
          </div>
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP['threat-model']}
              isSelected={selectedId === 'threat-model'}
              onSelect={setSelectedId}
              tone="branch"
            />
          </div>
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP['fraud-model']}
              isSelected={selectedId === 'fraud-model'}
              onSelect={setSelectedId}
              tone="branch"
            />
          </div>
        </div>

        {/* SVG Bus 2: All 3 branches converge into Center Decision Gate (x=450) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 72"
          className="h-18 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <path
            d="M 150 0 L 150 34 L 750 34 L 750 0 M 450 0 L 450 72"
            fill="none"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
          {isBranchToDecisionActive && (
            <path
              d="M 150 0 L 150 34 L 750 34 L 750 0 M 450 0 L 450 72"
              fill="none"
              stroke="url(#busGrad1)"
              strokeWidth="2.2"
              className="animate-flow-line"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <polygon
            points="450,72 445,62 455,62"
            fill={isBranchToDecisionActive ? '#818CF8' : '#64748b'}
          />
        </svg>

        {/* Row 3: Benign Outcome (left) <- Diamond Decision Gate (center) -> Security Alerts (right) */}
        <div className="relative grid grid-cols-3 items-center py-2">
          {/* Left: 06a Benign Log */}
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP['baseline-log']}
              isSelected={selectedId === 'baseline-log'}
              onSelect={setSelectedId}
              tone="benign"
            />
          </div>

          {/* Center: Diamond Decision Node */}
          <div className="flex items-center justify-center px-4">
            <button
              type="button"
              onClick={() => setSelectedId('decision')}
              aria-pressed={selectedId === 'decision'}
              className="group relative flex h-40 w-40 items-center justify-center text-center focus-visible:rounded-2xl"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-4 rotate-45 rounded-2xl border bg-gradient-to-br from-[#132044] to-[#0a1228] transition-all duration-180 group-hover:border-indigo-400/65 ${
                  selectedId === 'decision'
                    ? 'glow-ring-active scale-[1.03]'
                    : 'border-indigo-400/35'
                }`}
              />
              <span className="relative z-10 flex flex-col items-center px-3">
                <span className="font-mono text-[11px] font-medium text-indigo-300 tabular-nums">
                  Step 05
                </span>
                <span className="mt-1 font-display text-sm font-semibold leading-tight text-white">
                  Threat Detected?
                </span>
                <span className="mt-1 text-[11px] text-slate-400">Risk Gate</span>
              </span>
            </button>
          </div>

          {/* Right: 06b Security Alerts */}
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP.alerting}
              isSelected={selectedId === 'alerting'}
              onSelect={setSelectedId}
              tone="alert"
            />
          </div>

          {/* Left branch arrow & label */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[36.5%] top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          >
            <span className={`whitespace-nowrap text-[11px] font-medium ${isBenignActive ? 'text-sky-300' : 'text-slate-400'}`}>
              No · Normal
            </span>
            <ArrowLeft className={`h-4 w-4 ${isBenignActive ? 'text-sky-400' : 'text-slate-500'}`} />
          </div>

          {/* Right branch arrow & label */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[63.5%] top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          >
            <span
              className={`whitespace-nowrap text-[11px] font-medium ${isAlertActive ? 'text-violet-300' : 'text-slate-400'}`}
            >
              Yes · Risk
            </span>
            <ArrowRight
              className={`h-4 w-4 ${isAlertActive ? 'text-violet-400' : 'text-slate-500'}`}
            />
          </div>
        </div>

        {/* SVG Connector 3: Right column (x=750) down to Response & Feedback */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 56"
          className="h-14 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <path
            d="M 750 0 L 750 56"
            fill="none"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
          {isAlertActive && (
            <path
              d="M 750 0 L 750 56"
              fill="none"
              stroke="#A78BFA"
              strokeWidth="2.2"
              className="animate-flow-line"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <polygon points="750,56 745,46 755,46" fill={isAlertActive ? '#A78BFA' : '#64748b'} />
        </svg>

        {/* Row 4: Response & Protection + Continuous Feedback Loop note */}
        <div className="grid grid-cols-3 items-center">
          <div className="col-span-2 flex items-center gap-3 px-4">
            <div className="h-px flex-1 border-t border-dashed border-indigo-400/40" />
            <div
              className={`inline-flex items-center gap-2 text-xs transition-colors ${
                isFeedbackActive ? 'text-indigo-200' : 'text-slate-400'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              <span>Verified analyst outcomes feed back to refine Step 04 models</span>
            </div>
            <div className="h-px w-8 border-t border-dashed border-indigo-400/40" />
          </div>
          <div className="px-4">
            <NodeButton
              stage={STAGE_MAP.response}
              isSelected={selectedId === 'response'}
              onSelect={setSelectedId}
              tone="alert"
            />
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET VERTICAL FLOWCHART */}
      <div className="space-y-3 lg:hidden" role="region" aria-label="Project workflow steps">
        {WORKFLOW_STAGES.map((stage, idx) => (
          <div key={stage.id}>
            <NodeButton
              stage={stage}
              isSelected={selectedId === stage.id}
              onSelect={setSelectedId}
              tone={
                stage.kind === 'branch'
                  ? 'branch'
                  : stage.id === 'baseline-log'
                    ? 'benign'
                    : stage.id === 'alerting' || stage.id === 'response'
                      ? 'alert'
                      : 'default'
              }
            />
            {idx < WORKFLOW_STAGES.length - 1 && (
              <div className="flex justify-center py-2 text-slate-500" aria-hidden="true">
                <ArrowDown className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* INTERACTIVE STAGE DETAIL PANEL (single-elevation hairline section, zero nested boxes) */}
      <div
        className="mt-14 border-t hairline-divider pt-10"
        aria-live="polite"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="font-mono text-xs text-indigo-300 tabular-nums">
              Stage {selectedStage.stepNumber} · {selectedStage.role}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              {selectedStage.title}
            </h3>
          </div>
          <p className="font-mono text-xs text-slate-400 tabular-nums">
            {String(selectedIndex + 1).padStart(2, '0')} / {WORKFLOW_STAGES.length}
          </p>
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
          {selectedStage.summary}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t hairline-divider pt-8 md:grid-cols-3">
          <div>
            <h4 className="text-sm font-semibold text-white">Inputs</h4>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
              {selectedStage.inputs.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Processing Logic</h4>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{selectedStage.processing}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Outputs</h4>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
              {selectedStage.outputs.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive domain scenario switcher */}
        <div className="mt-10 border-t hairline-divider pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="text-sm font-semibold text-white">Sample Domain Walkthrough</h4>
            <div
              role="tablist"
              aria-label="Choose domain example"
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#0b1224] p-1 border hairline-divider"
            >
              {DOMAIN_TABS.map((tab) => {
                const active = activeDomain === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveDomain(tab.id)}
                    className={`min-h-9 whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200">
            {selectedStage.domainExamples[activeDomain]}
          </p>
        </div>
      </div>
    </div>
  );
}
