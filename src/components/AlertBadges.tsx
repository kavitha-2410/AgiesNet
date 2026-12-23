import type {AlertSeverity, AlertStatus, SecurityDomain} from '../types/cyber';

const SEVERITY_STYLES: Record<AlertSeverity, string> = {
  Critical: 'bg-rose-500/20 text-rose-300 border-rose-500/45 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
  High: 'bg-red-500/18 text-red-300 border-red-500/40',
  Medium: 'bg-amber-500/18 text-amber-300 border-amber-500/40',
  Low: 'bg-sky-500/18 text-sky-300 border-sky-500/40',
};

const STATUS_STYLES: Record<AlertStatus, string> = {
  New: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
  Investigating: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
  Resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
};

const DOMAIN_STYLES: Record<SecurityDomain, string> = {
  Government: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35',
  Banking: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35',
  Healthcare: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
};

export function SeverityBadge({severity}: {severity: AlertSeverity}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_STYLES[severity]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          severity === 'Critical'
            ? 'bg-rose-400 animate-pulse'
            : severity === 'High'
              ? 'bg-red-400'
              : severity === 'Medium'
                ? 'bg-amber-400'
                : 'bg-sky-400'
        }`}
      />
      {severity}
    </span>
  );
}

export function StatusBadge({status}: {status: AlertStatus}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function DomainBadge({domain}: {domain: SecurityDomain}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${DOMAIN_STYLES[domain]}`}
    >
      {domain}
    </span>
  );
}

export function RiskScoreBadge({score}: {score: number}) {
  const tone =
    score >= 80
      ? 'text-rose-300 bg-rose-500/15 border-rose-500/40'
      : score >= 60
        ? 'text-amber-300 bg-amber-500/15 border-amber-500/40'
        : 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${tone}`}>
      Risk: {score}/100
    </span>
  );
}
