import {useEffect, useMemo, useState} from 'react';
import {Globe2, MapPin, ShieldAlert, X} from 'lucide-react';
import type {SecurityDomain, ThreatMapNode} from '../types/cyber';
import {DomainBadge, RiskScoreBadge, SeverityBadge} from './AlertBadges';

interface ThreatWorldMapProps {
  nodes: ThreatMapNode[];
  allowedDomains: SecurityDomain[];
  activeFilter: 'All' | SecurityDomain;
  selectedNodeId?: string | null;
  onSelectNode?: (node: ThreatMapNode) => void;
  latestNodeId?: string | null;
}

const DOMAIN_MARKER_COLORS: Record<
  SecurityDomain,
  {dot: string; glow: string; ring: string; label: string; arc: string}
> = {
  Government: {
    dot: 'bg-cyan-400',
    glow: 'shadow-[0_0_16px_rgba(34,211,238,0.95)]',
    ring: 'ring-cyan-300',
    label: 'Government',
    arc: '#22d3ee',
  },
  Banking: {
    dot: 'bg-violet-400',
    glow: 'shadow-[0_0_16px_rgba(167,139,250,0.95)]',
    ring: 'ring-violet-300',
    label: 'Banking',
    arc: '#a78bfa',
  },
  Healthcare: {
    dot: 'bg-emerald-400',
    glow: 'shadow-[0_0_16px_rgba(52,211,153,0.95)]',
    ring: 'ring-emerald-300',
    label: 'Healthcare',
    arc: '#34d399',
  },
};

export default function ThreatWorldMap({
  nodes,
  allowedDomains,
  activeFilter,
  selectedNodeId,
  onSelectNode,
  latestNodeId,
}: ThreatWorldMapProps) {
  const visibleNodes = useMemo(
    () =>
      nodes.filter((node) => {
        if (!allowedDomains.includes(node.targetDomain)) return false;
        if (activeFilter !== 'All' && node.targetDomain !== activeFilter) return false;
        return true;
      }),
    [nodes, allowedDomains, activeFilter],
  );

  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    nodes[0]?.id ?? 'NODE-GOV-IN',
  );
  const [popupOpen, setPopupOpen] = useState(true);

  const activeId = selectedNodeId ?? internalSelectedId;

  const selectedNode = useMemo(() => {
    const foundVisible = visibleNodes.find((n) => n.id === activeId);
    return foundVisible ?? visibleNodes[0] ?? nodes[0];
  }, [visibleNodes, activeId, nodes]);

  useEffect(() => {
    if (selectedNodeId) {
      setInternalSelectedId(selectedNodeId);
      setPopupOpen(true);
    }
  }, [selectedNodeId]);

  const handleMarkerClick = (node: ThreatMapNode) => {
    setInternalSelectedId(node.id);
    setPopupOpen(true);
    onSelectNode?.(node);
  };

  return (
    <div className="glass-card flex flex-col rounded-2xl border border-blue-400/25 p-5">
      {/* Map Header & Domain Marker Color Legend */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Globe2 className="h-5 w-5 shrink-0 text-cyan-400" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-semibold text-white">
                Global Threat Origin Map
              </h3>
              <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Demo Data
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Click any glowing domain marker to inspect origin city, country, IP &amp; risk score
            </p>
          </div>
        </div>

        {/* Color Legend — strictly scoped to authorized domains */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#060d20]/80 px-3 py-1.5 text-xs">
          {allowedDomains.map((domain) => {
            const colors = DOMAIN_MARKER_COLORS[domain];
            return (
              <span key={domain} className="inline-flex items-center gap-1.5 text-slate-200">
                <span className={`h-2.5 w-2.5 rounded-full ${colors.dot} ${colors.glow}`} />
                {colors.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Interactive World Map Canvas */}
      <div className="relative h-72 w-full overflow-hidden rounded-xl border border-blue-400/20 bg-[#040a1a] cyber-grid-bg sm:h-80">
        <svg
          viewBox="0 0 1000 500"
          className="h-full w-full opacity-60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mapStroke" x1="0" y1="0" x2="1000" y2="500" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" stopOpacity="0.55" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Stylized continent silhouettes */}
          <path
            d="M110,115 L250,95 L310,155 L265,220 L185,235 L130,185 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />
          <path
            d="M270,255 L350,275 L370,360 L320,435 L275,380 L255,305 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />
          <path
            d="M445,105 L560,95 L595,155 L535,190 L455,175 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />
          <path
            d="M455,198 L560,205 L585,320 L520,395 L465,335 L445,250 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />
          <path
            d="M590,105 L850,110 L895,215 L770,275 L640,255 L595,180 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />
          <path
            d="M760,320 L875,325 L890,400 L785,415 L745,365 Z"
            fill="rgba(30, 58, 138, 0.35)"
            stroke="url(#mapStroke)"
            strokeWidth="1.5"
          />

          {/* Telemetry connection arcs toward central CyberShield hub */}
          {visibleNodes.map((node) => {
            const nx = node.x * 10;
            const ny = node.y * 5;
            const hubX = 500;
            const hubY = 230;
            const ctrlX = (nx + hubX) / 2;
            const ctrlY = Math.min(ny, hubY) - 45;
            return (
              <path
                key={`arc-${node.id}`}
                d={`M ${nx} ${ny} Q ${ctrlX} ${ctrlY} ${hubX} ${hubY}`}
                fill="none"
                stroke={DOMAIN_MARKER_COLORS[node.targetDomain].arc}
                strokeOpacity="0.38"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
            );
          })}
        </svg>

        {/* Interactive Domain-Colored Markers */}
        {visibleNodes.map((node) => {
          const isSelected = selectedNode?.id === node.id;
          const isLatest = latestNodeId === node.id;
          const colors = DOMAIN_MARKER_COLORS[node.targetDomain];

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleMarkerClick(node)}
              style={{left: `${node.x}%`, top: `${node.y}%`}}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              aria-label={`Inspect ${node.city}, ${node.country} (${node.targetDomain})`}
            >
              <span
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${colors.dot} ${
                  isLatest ? 'h-8 w-8 opacity-75' : 'h-6 w-6 opacity-50'
                } animate-ping-slow`}
              />
              <span
                className={`relative flex h-4 w-4 items-center justify-center rounded-full ${colors.dot} ${colors.glow} ring-2 transition-transform ${
                  isSelected
                    ? `scale-125 ring-white`
                    : `${colors.ring}/60 group-hover:scale-125`
                }`}
              />
              <span className="pointer-events-none absolute left-1/2 top-5 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#060d20]/95 px-2 py-0.5 text-[10px] font-medium text-white shadow-lg group-hover:block">
                {node.city} • {node.targetDomain}
              </span>
            </button>
          );
        })}

        {/* Floating Marker Detail Card on Click (Desktop/Tablet overlay) */}
        {selectedNode && popupOpen && (
          <div className="absolute bottom-3 left-3 z-20 hidden w-80 rounded-xl border border-blue-400/35 bg-[#071026]/95 p-3.5 shadow-2xl shadow-black/70 backdrop-blur-xl sm:block animate-page-enter">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-cyan-400" />
                <p className="font-display text-sm font-bold text-white">
                  {selectedNode.city}, {selectedNode.country}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPopupOpen(false)}
                aria-label="Close marker details"
                className="rounded-md p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <DomainBadge domain={selectedNode.targetDomain} />
              <SeverityBadge severity={selectedNode.severity} />
              <RiskScoreBadge score={selectedNode.riskScore} />
            </div>

            <div className="mt-2.5 space-y-1 text-xs text-slate-300">
              <p>
                <span className="text-slate-400">Threat Type:</span>{' '}
                <span className="font-medium text-white">{selectedNode.threatType}</span>
              </p>
              <p>
                <span className="text-slate-400">Source IP:</span>{' '}
                <span className="font-mono text-cyan-300">{selectedNode.sourceIp}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Selected Marker Inspection Strip (always visible across mobile & desktop) */}
      {selectedNode && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-blue-400/25 bg-[#08122b]/90 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-cyan-400" />
              <span className="font-display text-sm font-bold text-white">
                {selectedNode.city}, {selectedNode.country}
              </span>
              <DomainBadge domain={selectedNode.targetDomain} />
              <SeverityBadge severity={selectedNode.severity} />
              <RiskScoreBadge score={selectedNode.riskScore} />
            </div>
            <p className="text-xs text-slate-200">
              <span className="font-semibold text-cyan-300">{selectedNode.threatType}:</span>{' '}
              {selectedNode.summary}
            </p>
          </div>
          <div className="shrink-0 space-y-0.5 text-left sm:text-right">
            <p className="font-mono text-xs text-cyan-300">IP: {selectedNode.sourceIp}</p>
            <p className="text-[11px] text-slate-400">
              {selectedNode.activeThreats} events/hr • Last: {selectedNode.lastSeen}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
