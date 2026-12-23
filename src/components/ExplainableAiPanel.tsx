import {BrainCircuit, CheckCircle2, ShieldAlert} from 'lucide-react';
import type {ExplainableAiDetails} from '../types/cyber';
import {DomainBadge, RiskScoreBadge} from './AlertBadges';

interface ExplainableAiPanelProps {
  xai: ExplainableAiDetails;
  compact?: boolean;
}

export default function ExplainableAiPanel({xai, compact = false}: ExplainableAiPanelProps) {
  return (
    <div className="rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-[#0a183b]/95 via-[#091330]/95 to-[#121036]/95 p-4 shadow-lg shadow-blue-950/50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
            <BrainCircuit className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
              Explainable AI (XAI) Analysis
            </p>
            <p className="text-[11px] text-slate-400">{xai.modelVersion}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <DomainBadge domain={xai.affectedDomain} />
          <RiskScoreBadge score={xai.riskScore} />
          <span className="rounded-md border border-indigo-400/35 bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-200">
            {xai.confidence}% Confidence
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-3 text-xs">
        <div>
          <p className="font-semibold uppercase tracking-wider text-slate-400">
            Why Threat Was Detected
          </p>
          <p className="mt-1 leading-relaxed text-slate-100">{xai.whyDetected}</p>
        </div>

        {!compact && (
          <div>
            <p className="font-semibold uppercase tracking-wider text-slate-400">
              Suspicious Activity &amp; Affected Asset
            </p>
            <p className="mt-1 text-slate-200">{xai.suspiciousActivity}</p>
            <p className="mt-1 font-mono text-[11px] text-cyan-300">
              Affected Asset: {xai.affectedAsset}
            </p>
          </div>
        )}

        {/* Feature Contribution Weights */}
        <div>
          <p className="mb-2 font-semibold uppercase tracking-wider text-slate-400">
            AI Feature Attribution Signals
          </p>
          <div className="space-y-2">
            {xai.featureSignals.map((sig) => (
              <div key={sig.signal} className="rounded-xl border border-white/10 bg-black/25 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{sig.signal}</span>
                  <span className="font-mono font-semibold text-cyan-300">+{sig.weight}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
                    style={{width: `${Math.min(100, sig.weight)}%`}}
                  />
                </div>
                {!compact && <p className="mt-1 text-[11px] text-slate-400">{sig.detail}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Action */}
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
          {xai.riskScore >= 85 ? (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          )}
          <div>
            <p className="font-semibold uppercase tracking-wider text-emerald-300">
              Recommended Security Action
            </p>
            <p className="mt-0.5 text-slate-100">{xai.recommendedAction}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
