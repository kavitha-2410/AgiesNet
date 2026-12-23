import {Link, useNavigate} from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {SeverityBadge} from '../components/AlertBadges';
import {DualLineTrendChart} from '../components/Charts';
import {AiCopilotAvatar} from '../components/CyberIllustrations';
import {CircularScoreGauge, StatCard} from '../components/DashboardCards';
import {
  DOMAIN_STATUS_OVERVIEW,
  INITIAL_ALERTS,
  MAIN_DASHBOARD_KPIS,
  MAIN_THREAT_ACTIVITY,
} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';

export default function MainDashboardPage() {
  const {user} = useAuth();
  const navigate = useNavigate();

  const iconMap = {
    'total-events': Activity,
    'threats-detected': ShieldAlert,
    'under-review': Clock,
    protected: ShieldCheck,
  } as const;

  const quickPrompts = [
    {label: 'Check latest threats', prompt: 'Check latest threats'},
    {label: 'Explain this alert', prompt: 'Any suspicious activity in Banking?'},
    {label: 'Generate report', prompt: 'Generate executive security summary'},
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header matching reference image 3 */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Hello, {user?.name ?? 'Admin'}!
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here&apos;s your multi-domain security overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/monitoring"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Feed Active
          </Link>
          <Link
            to="/reports"
            className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
          >
            <FileText className="h-3.5 w-3.5" />
            Security Reports
          </Link>
        </div>
      </div>

      {/* Top 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MAIN_DASHBOARD_KPIS.map((kpi) => {
          const Icon = iconMap[kpi.id as keyof typeof iconMap];
          return (
            <StatCard
              key={kpi.id}
              title={kpi.label}
              value={kpi.value}
              delta={kpi.delta}
              trend={kpi.trend}
              subtitle={kpi.subtitle}
              icon={Icon}
              accent={kpi.accent}
            />
          );
        })}
      </div>

      {/* Middle Row: Domain Security Status + AI Copilot Assistant Widget */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Domain Security Status */}
        <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Domain Security Status</h2>
              <p className="text-xs text-slate-400">
                Real-time integrity posture across protected critical sectors
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> All Systems Operational
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {DOMAIN_STATUS_OVERVIEW.map((item) => (
              <CircularScoreGauge
                key={item.domain}
                label={item.domain}
                score={item.score}
                status={item.status}
                color={item.color}
                trackColor={item.trackColor}
                summary={item.summary}
                onClick={() => navigate(item.route)}
              />
            ))}
          </div>
        </div>

        {/* AI Copilot Assistant Widget */}
        <div className="glass-card flex flex-col items-center justify-between rounded-2xl border border-indigo-400/30 bg-gradient-to-b from-indigo-950/50 via-[#0a1330]/85 to-[#070f24]/95 p-5 text-center lg:col-span-4">
          <div className="w-full">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <h2 className="font-display text-base font-bold text-white">AI Copilot</h2>
                <p className="text-[11px] text-slate-400">Your Security Assistant</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                <Sparkles className="h-2.5 w-2.5" /> Online
              </span>
            </div>

            <div className="mt-4 flex flex-col items-center">
              <AiCopilotAvatar className="h-20 w-20 drop-shadow-[0_0_20px_rgba(56,189,248,0.4)]" />
              <div className="mt-2 rounded-xl border border-cyan-400/25 bg-[#0e1d44]/90 px-4 py-2 text-xs font-medium text-cyan-100 shadow-inner">
                How can I help you today?
              </div>
            </div>
          </div>

          <div className="mt-4 w-full space-y-2">
            {quickPrompts.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate('/copilot', {state: {initialPrompt: item.prompt}})}
                className="flex w-full items-center justify-between rounded-xl border border-blue-400/20 bg-[#0b1738]/80 px-3.5 py-2 text-left text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/50 hover:bg-blue-600/20 hover:text-white"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Threat Activity Chart + Security Risk Overview & Recent Threat Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Threat Activity Chart */}
        <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Threat Activity &amp; Risk Overview
              </h2>
              <p className="text-xs text-slate-400">
                7-day comparison of detected events vs confirmed high-risk anomalies
              </p>
            </div>
            <span className="rounded-lg border border-blue-400/25 bg-blue-500/10 px-2.5 py-1 font-mono text-xs text-cyan-300">
              Composite Risk: 71/100
            </span>
          </div>

          <DualLineTrendChart
            data={MAIN_THREAT_ACTIVITY}
            primaryName="Total Flagged Events"
            secondaryName="High-Risk Threats"
            height={250}
          />

          {/* Security Risk Overview Mini Bars */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t hairline-divider pt-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Anomaly Detection</span>
                <span className="font-semibold text-cyan-300">45%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-[45%] rounded-full bg-cyan-400" />
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Unauthorized Access</span>
                <span className="font-semibold text-violet-300">35%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-[35%] rounded-full bg-violet-400" />
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Malicious Exfiltration</span>
                <span className="font-semibold text-rose-300">20%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-[20%] rounded-full bg-rose-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Threat Alerts */}
        <div className="glass-card flex flex-col rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-lg font-bold text-white">Recent Threat Alerts</h2>
            </div>
            <Link
              to="/alerts"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All →
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {INITIAL_ALERTS.slice(0, 5).map((alert) => (
              <Link
                key={alert.id}
                to="/alerts"
                className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#08122b]/80 p-3.5 transition-all hover:border-cyan-400/40 hover:bg-[#0d1b3f]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{alert.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {alert.domain} • {alert.timestamp}
                  </p>
                </div>
                <SeverityBadge severity={alert.severity} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
