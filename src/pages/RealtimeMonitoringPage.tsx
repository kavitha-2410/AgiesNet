import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Activity,
  BrainCircuit,
  Clock,
  Flame,
  HeartPulse,
  Info,
  Landmark,
  MapPin,
  Network,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react';
import {DomainBadge, RiskScoreBadge, SeverityBadge} from '../components/AlertBadges';
import {PageHeader} from '../components/DashboardCards';
import ExplainableAiPanel from '../components/ExplainableAiPanel';
import ModalDialog from '../components/ModalDialog';
import ThreatWorldMap from '../components/ThreatWorldMap';
import {
  getLiveEventsForDomains,
  getMapNodesForDomains,
  getSimulatedPoolForDomains,
} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {cyberApi} from '../services/api';
import type {LiveThreatEvent, SecurityDomain, ThreatMapNode} from '../types/cyber';

type DomainFilter = 'All' | SecurityDomain;

const DOMAIN_META: Record<
  SecurityDomain,
  {
    title: string;
    subtitle: string;
    icon: typeof Landmark;
    borderClass: string;
    iconClass: string;
    pillActive: string;
    dotColor: string;
  }
> = {
  Government: {
    title: 'Government Live Feed & Alerts',
    subtitle: 'Land record access, suspicious modifications & exam data threats',
    icon: Landmark,
    borderClass: 'border-cyan-400/30',
    iconClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/35',
    pillActive:
      'bg-cyan-500/25 text-cyan-200 border-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.25)]',
    dotColor: 'bg-cyan-400',
  },
  Banking: {
    title: 'Banking Live Feed & Alerts',
    subtitle: 'Suspicious transactions, unauthorized login & account access threats',
    icon: Wallet,
    borderClass: 'border-violet-400/30',
    iconClass: 'bg-violet-500/20 text-violet-300 border-violet-400/35',
    pillActive:
      'bg-violet-500/25 text-violet-200 border-violet-400/50 shadow-[0_0_16px_rgba(167,139,250,0.25)]',
    dotColor: 'bg-violet-400',
  },
  Healthcare: {
    title: 'Healthcare Live Feed & Alerts',
    subtitle: 'Unauthorized patient record access, bulk downloads & medical data threats',
    icon: HeartPulse,
    borderClass: 'border-emerald-400/30',
    iconClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
    pillActive:
      'bg-emerald-500/25 text-emerald-200 border-emerald-400/50 shadow-[0_0_16px_rgba(52,211,153,0.25)]',
    dotColor: 'bg-emerald-400',
  },
};

export default function RealtimeMonitoringPage() {
  const {isSuperAdmin, allowedDomains, primaryDomain} = useAuth();

  const simulatedPool = useMemo(
    () => getSimulatedPoolForDomains(allowedDomains),
    [allowedDomains],
  );

  const [events, setEvents] = useState<LiveThreatEvent[]>(() =>
    getLiveEventsForDomains(allowedDomains),
  );
  const [mapNodes, setMapNodes] = useState<ThreatMapNode[]>(() =>
    getMapNodesForDomains(allowedDomains),
  );
  const [domainFilter, setDomainFilter] = useState<DomainFilter>(() =>
    isSuperAdmin ? 'All' : (primaryDomain ?? 'Government'),
  );
  const [selectedMapNodeId, setSelectedMapNodeId] = useState<string | null>(null);
  const [latestMapNodeId, setLatestMapNodeId] = useState<string | null>(null);
  const [xaiEvent, setXaiEvent] = useState<LiveThreatEvent | null>(null);
  const [isLive, setIsLive] = useState(true);
  const [poolIndex, setPoolIndex] = useState(0);

  const fetchMonitoring = useCallback(async () => {
    try {
      const data = await cyberApi.getMonitoring();
      setEvents(data.events);
      setMapNodes(data.mapNodes);
    } catch {
      setEvents(getLiveEventsForDomains(allowedDomains));
      setMapNodes(getMapNodesForDomains(allowedDomains));
    }
  }, [allowedDomains]);

  useEffect(() => {
    setDomainFilter(isSuperAdmin ? 'All' : (primaryDomain ?? 'Government'));
    setSelectedMapNodeId(null);
    setLatestMapNodeId(null);
    setPoolIndex(0);
    fetchMonitoring();
  }, [fetchMonitoring, isSuperAdmin, primaryDomain]);

  const pushSimulatedEvent = useCallback(
    async (idx: number) => {
      try {
        const {event} = await cyberApi.simulateMonitoringThreat();
        setEvents((prev) => [event, ...prev].slice(0, 24));
        setLatestMapNodeId(event.mapNodeId);
        setMapNodes((prev) =>
          prev.map((node) =>
            node.id === event.mapNodeId
              ? {
                  ...node,
                  threatType: event.eventType,
                  severity: event.severity,
                  riskScore: event.riskScore,
                  sourceIp: event.sourceIp,
                  lastSeen: event.time,
                  activeThreats: node.activeThreats + 1,
                  summary: event.message,
                }
              : node,
          ),
        );
      } catch {
        if (simulatedPool.length === 0) return;
        const template = simulatedPool[idx % simulatedPool.length];
        const nowTime = new Date().toLocaleTimeString('en-GB', {hour12: false});
        const nextEvent: LiveThreatEvent = {
          ...template,
          id: `EVT-${Date.now().toString().slice(-5)}`,
          time: nowTime,
        };
        setEvents((prev) => [nextEvent, ...prev].slice(0, 24));
        setLatestMapNodeId(nextEvent.mapNodeId);
      }
    },
    [simulatedPool],
  );

  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => {
      setPoolIndex((prev) => {
        const nextIdx = (prev + 1) % Math.max(1, simulatedPool.length);
        pushSimulatedEvent(nextIdx);
        return nextIdx;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isLive, simulatedPool.length, pushSimulatedEvent]);

  const handleManualSimulate = () => {
    const nextIdx = (poolIndex + 1) % Math.max(1, simulatedPool.length);
    setPoolIndex(nextIdx);
    pushSimulatedEvent(nextIdx);
  };

  const domainCounts = useMemo(
    () => ({
      All: events.length,
      Government: events.filter((e) => e.domain === 'Government').length,
      Banking: events.filter((e) => e.domain === 'Banking').length,
      Healthcare: events.filter((e) => e.domain === 'Healthcare').length,
    }),
    [events],
  );

  const visibleDomains: SecurityDomain[] = isSuperAdmin
    ? domainFilter === 'All'
      ? ['Government', 'Banking', 'Healthcare']
      : [domainFilter]
    : allowedDomains;

  const effectiveMapFilter: DomainFilter = isSuperAdmin
    ? domainFilter
    : (primaryDomain ?? 'Government');

  const timelineEvents = useMemo(
    () =>
      effectiveMapFilter === 'All'
        ? events.slice(0, 6)
        : events.filter((e) => e.domain === effectiveMapFilter).slice(0, 6),
    [events, effectiveMapFilter],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          isSuperAdmin
            ? 'Real-Time Threat Monitoring'
            : `${primaryDomain} Real-Time Monitoring`
        }
        subtitle={
          isSuperAdmin
            ? 'Multi-domain live threat feeds, Explainable AI telemetry & global origin map'
            : `Live threat feed, Explainable AI & origin map scoped strictly to ${primaryDomain}`
        }
        icon={Activity}
        iconAccent="from-emerald-500/25 to-cyan-500/25 border-emerald-400/35 text-emerald-300"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <Info className="h-3.5 w-3.5" />
              SQLite Live Stream (Demo)
            </span>

            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                isLive
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-400/35 bg-slate-500/15 text-slate-300'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                }`}
              />
              {isLive ? 'Live Stream' : 'Paused'}
            </span>

            <button
              type="button"
              onClick={() => setIsLive((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/25 bg-[#0c1633] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              {isLive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isLive ? 'Pause' : 'Resume'}
            </button>

            <button
              type="button"
              onClick={handleManualSimulate}
              className="btn-primary-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Zap className="h-3.5 w-3.5" />
              Simulate Threat
            </button>
          </div>
        }
      />

      {/* Domain Filter Bar */}
      <div className="glass-card flex flex-col justify-between gap-3 rounded-2xl border border-blue-400/25 p-4 sm:flex-row sm:items-center">
        {isSuperAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Domain Filter:
            </span>
            {(['All', 'Government', 'Banking', 'Healthcare'] as DomainFilter[]).map((filter) => {
              const active = domainFilter === filter;
              const activeClass =
                filter === 'All'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400/50 shadow'
                  : DOMAIN_META[filter].pillActive;

              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setDomainFilter(filter);
                    setSelectedMapNodeId(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? activeClass
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-blue-400/40 hover:text-white'
                  }`}
                >
                  {filter !== 'All' && (
                    <span className={`h-2 w-2 rounded-full ${DOMAIN_META[filter].dotColor}`} />
                  )}
                  <span>{filter}</span>
                  <span className="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                    {domainCounts[filter]}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authorized Domain: {primaryDomain} Only
            </span>
            <span className="font-mono text-xs text-slate-300">
              {events.length} active events
            </span>
          </div>
        )}

        <p className="text-xs text-slate-400">
          Click any threat card for Explainable AI (XAI) reasoning &amp; map origin
        </p>
      </div>

      {/* Global Threat Origin Map */}
      <ThreatWorldMap
        nodes={mapNodes}
        allowedDomains={allowedDomains}
        activeFilter={effectiveMapFilter}
        selectedNodeId={selectedMapNodeId}
        latestNodeId={latestMapNodeId}
        onSelectNode={(node) => setSelectedMapNodeId(node.id)}
      />

      {/* Separate Domain-Wise Live Threat Feed & Alerts */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          visibleDomains.length === 3 ? 'xl:grid-cols-3' : 'grid-cols-1'
        }`}
      >
        {visibleDomains.map((domain) => {
          const meta = DOMAIN_META[domain];
          const Icon = meta.icon;
          const domainEvents = events.filter((e) => e.domain === domain);

          return (
            <section
              key={domain}
              className={`glass-card flex flex-col rounded-2xl border p-5 ${meta.borderClass}`}
            >
              <div className="mb-4 flex items-start justify-between gap-3 border-b hairline-divider pb-3.5">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-white">{meta.title}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">{meta.subtitle}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  ● {domainEvents.length}
                </span>
              </div>

              <div className="max-h-[430px] flex-1 space-y-3 overflow-y-auto pr-1">
                {domainEvents.map((evt) => {
                  const isNodeSelected = selectedMapNodeId === evt.mapNodeId;
                  return (
                    <div
                      key={evt.id}
                      onClick={() => setSelectedMapNodeId(evt.mapNodeId)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                        isNodeSelected
                          ? 'border-cyan-400/60 bg-blue-950/50 shadow-[0_0_20px_rgba(34,211,238,0.16)]'
                          : 'border-white/10 bg-[#071028]/85 hover:border-blue-400/40 hover:bg-[#0b1738]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300">
                          <Clock className="h-3.5 w-3.5" />
                          {evt.time}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {evt.isHoneypot && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/35">
                              <Flame className="h-2.5 w-2.5" /> Honeypot
                            </span>
                          )}
                          <SeverityBadge severity={evt.severity} />
                          <RiskScoreBadge score={evt.riskScore} />
                        </div>
                      </div>

                      <p className="mt-2 text-sm font-semibold text-white">{evt.message}</p>
                      <p className="mt-1 text-[11px] font-medium text-indigo-300">
                        Category: {evt.eventType}
                      </p>

                      <div className="mt-2.5 grid grid-cols-1 gap-1.5 border-t border-white/[0.07] pt-2.5 text-[11px] text-slate-300 sm:grid-cols-2">
                        <span className="inline-flex items-center gap-1.5 truncate font-mono text-cyan-200">
                          <Network className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                          {evt.sourceIp}
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          {evt.location}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setXaiEvent(evt);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/25 hover:text-white"
                        >
                          <BrainCircuit className="h-3 w-3" />
                          Explain Why (XAI)
                        </button>
                        <span
                          className={`font-semibold ${
                            evt.blocked ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {evt.blocked ? 'Auto-Blocked' : 'Flagged for SOC'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Threat Event Timeline */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Threat Event Timeline ({effectiveMapFilter})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Persisted chronological event stream</span>
        </div>

        <div className="relative space-y-4 border-l border-blue-400/30 pl-5">
          {timelineEvents.map((evt) => (
            <div key={`tl-${evt.id}`} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-cyan-400 ring-4 ring-[#060d20]" />
              <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-cyan-300">{evt.time}</span>
                    <span className="text-xs font-semibold text-white">{evt.eventType}</span>
                    <DomainBadge domain={evt.domain} />
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{evt.message}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {evt.sourceIp} • {evt.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={evt.severity} />
                  <RiskScoreBadge score={evt.riskScore} />
                  {evt.xai && (
                    <button
                      type="button"
                      onClick={() => setXaiEvent(evt)}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <BrainCircuit className="h-3.5 w-3.5" />
                      XAI
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Explainable AI Modal for Live Events */}
      <ModalDialog
        open={Boolean(xaiEvent)}
        onClose={() => setXaiEvent(null)}
        title={xaiEvent?.message ?? 'Threat Analysis'}
        subtitle={xaiEvent ? `${xaiEvent.id} • ${xaiEvent.time} • ${xaiEvent.location}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {xaiEvent && xaiEvent.xai && <ExplainableAiPanel xai={xaiEvent.xai} />}
      </ModalDialog>
    </div>
  );
}
