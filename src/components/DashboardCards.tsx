import type {LucideIcon} from 'lucide-react';
import {ArrowDownRight, ArrowUpRight, Minus} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'cyan' | 'red' | 'amber' | 'emerald' | 'violet';
  badgeText?: string;
}

const ACCENT_MAP = {
  blue: {
    border: 'border-blue-400/25 hover:border-blue-400/50',
    iconBg: 'bg-blue-500/20 text-blue-300 border-blue-400/35',
    glow: 'from-blue-500/12 via-transparent to-transparent',
    deltaUp: 'text-emerald-300',
  },
  cyan: {
    border: 'border-cyan-400/25 hover:border-cyan-400/50',
    iconBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/35',
    glow: 'from-cyan-500/12 via-transparent to-transparent',
    deltaUp: 'text-emerald-300',
  },
  red: {
    border: 'border-rose-400/25 hover:border-rose-400/50',
    iconBg: 'bg-rose-500/20 text-rose-300 border-rose-400/35',
    glow: 'from-rose-500/12 via-transparent to-transparent',
    deltaUp: 'text-rose-300',
  },
  amber: {
    border: 'border-amber-400/25 hover:border-amber-400/50',
    iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/35',
    glow: 'from-amber-500/12 via-transparent to-transparent',
    deltaUp: 'text-amber-300',
  },
  emerald: {
    border: 'border-emerald-400/25 hover:border-emerald-400/50',
    iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
    glow: 'from-emerald-500/12 via-transparent to-transparent',
    deltaUp: 'text-emerald-300',
  },
  violet: {
    border: 'border-violet-400/25 hover:border-violet-400/50',
    iconBg: 'bg-violet-500/20 text-violet-300 border-violet-400/35',
    glow: 'from-violet-500/12 via-transparent to-transparent',
    deltaUp: 'text-violet-300',
  },
};

export function StatCard({
  title,
  value,
  delta,
  trend = 'up',
  subtitle,
  icon: Icon,
  accent = 'blue',
  badgeText,
}: StatCardProps) {
  const styles = ACCENT_MAP[accent];

  return (
    <div
      className={`glass-card glass-card-hover relative overflow-hidden rounded-2xl p-5 ${styles.border}`}
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${styles.glow}`} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {value}
            </span>
            {badgeText && (
              <span className="rounded-md bg-rose-500/20 px-2 py-0.5 text-xs font-semibold text-rose-300 border border-rose-500/30">
                {badgeText}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${styles.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-3 flex items-center justify-between gap-2 text-xs">
        {delta ? (
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              trend === 'down' && accent !== 'red'
                ? 'text-rose-300'
                : trend === 'neutral'
                  ? 'text-amber-300'
                  : accent === 'red'
                    ? 'text-rose-300'
                    : 'text-emerald-300'
            }`}
          >
            {trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
            {trend === 'down' && <ArrowDownRight className="h-3.5 w-3.5" />}
            {trend === 'neutral' && <Minus className="h-3.5 w-3.5" />}
            {delta}
          </span>
        ) : (
          <span />
        )}
        {subtitle && <span className="truncate text-slate-400">{subtitle}</span>}
      </div>
    </div>
  );
}

interface CircularScoreGaugeProps {
  label: string;
  score: number;
  status: string;
  color: string;
  trackColor: string;
  summary?: string;
  onClick?: () => void;
  locked?: boolean;
}

export function CircularScoreGauge({
  label,
  score,
  status,
  color,
  trackColor,
  summary,
  onClick,
  locked = false,
}: CircularScoreGaugeProps) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`group flex flex-col items-center rounded-2xl border border-white/10 bg-[#081129]/75 p-4 text-center transition-all ${
        onClick
          ? 'cursor-pointer hover:border-cyan-400/45 hover:bg-[#0d193a]/90 hover:-translate-y-0.5'
          : 'cursor-default'
      } ${locked ? 'opacity-65' : ''}`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth="10"
          />
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{filter: `drop-shadow(0 0 8px ${color}66)`}}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold text-white">{score}%</span>
        </div>
      </div>

      <p className="mt-2 font-display text-sm font-semibold text-white group-hover:text-cyan-300">
        {label}
      </p>
      {summary && <p className="mt-0.5 text-[11px] text-slate-400">{summary}</p>}
      <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
        ↑ {status}
      </span>
    </button>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle: string;
  icon?: LucideIcon;
  iconAccent?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  iconAccent = 'from-cyan-500/25 to-blue-600/25 border-cyan-400/35 text-cyan-300',
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3.5">
        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${iconAccent}`}
          >
            <Icon className="h-6 w-6" />
          </div>
        )}
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
