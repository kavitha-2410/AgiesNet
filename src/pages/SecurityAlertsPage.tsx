import {useCallback, useEffect, useMemo, useState} from 'react';
import {BellRing, BrainCircuit, Eye, Flame, RefreshCw, Search, ShieldCheck} from 'lucide-react';
import {
  DomainBadge,
  RiskScoreBadge,
  SeverityBadge,
  StatusBadge,
} from '../components/AlertBadges';
import {PageHeader} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import ExplainableAiPanel from '../components/ExplainableAiPanel';
import ModalDialog from '../components/ModalDialog';
import DataTable, {type TableColumn} from '../components/Tables';
import {getAlertsForDomains} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import {cyberApi} from '../services/api';
import type {AlertSeverity, AlertStatus, SecurityAlert} from '../types/cyber';

const SEVERITY_PILLS: Array<'All' | AlertSeverity> = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
];

export default function SecurityAlertsPage() {
  const {isSuperAdmin, allowedDomains, primaryDomain} = useAuth();
  const {showToast} = useToast();

  const [alerts, setAlerts] = useState<SecurityAlert[]>(() =>
    getAlertsForDomains(allowedDomains),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverity>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AlertStatus>('All');
  const [selectedAlert, setSelectedAlert] = useState<SecurityAlert | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadAlerts = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    try {
      const {alerts: remoteAlerts} = await cyberApi.getAlerts();
      setAlerts(remoteAlerts);
    } catch {
      setAlerts(getAlertsForDomains(allowedDomains));
    } finally {
      if (showSpinner) setIsRefreshing(false);
    }
  }, [allowedDomains]);

  useEffect(() => {
    setDomainFilter('All');
    setSelectedAlert(null);
    loadAlerts(false);
  }, [loadAlerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return alerts.filter((alert) => {
      if (!allowedDomains.includes(alert.domain)) return false;
      if (isSuperAdmin && domainFilter !== 'All' && alert.domain !== domainFilter) return false;
      if (severityFilter !== 'All' && alert.severity !== severityFilter) return false;
      if (statusFilter !== 'All' && alert.status !== statusFilter) return false;
      if (q) {
        const hay = `${alert.id} ${alert.title} ${alert.description} ${alert.domain} ${alert.affectedAsset} ${alert.location} ${alert.sourceIp}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, allowedDomains, isSuperAdmin, searchQuery, domainFilter, severityFilter, statusFilter]);

  const newCount = alerts.filter((a) => a.status === 'New').length;

  const updateAlertStatus = async (id: string, nextStatus: AlertStatus) => {
    try {
      await cyberApi.updateAlertStatus(id, nextStatus);
      setAlerts((prev) =>
        prev.map((item) => (item.id === id ? {...item, status: nextStatus} : item)),
      );
      setSelectedAlert((prev) => (prev && prev.id === id ? {...prev, status: nextStatus} : prev));
      showToast('Alert Updated', `${id} marked as ${nextStatus} & logged in Audit Trail.`, 'success');
    } catch (err) {
      showToast(
        'Update Failed',
        err instanceof Error ? err.message : 'Could not update alert status',
        'warning',
      );
    }
  };

  const handleRefresh = async () => {
    await loadAlerts(true);
    showToast(
      'Telemetry Synced',
      isSuperAdmin
        ? 'All multi-domain alerts synced from database.'
        : `${primaryDomain} Security alerts synced from database.`,
      'info',
    );
  };

  const columns: TableColumn<SecurityAlert>[] = [
    {
      key: 'id',
      header: 'Alert ID',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-semibold text-cyan-300">{row.id}</span>
          {row.isHoneypot && (
            <span
              title="Triggered by AI Honeypot Decoy"
              className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/35"
            >
              <Flame className="h-2.5 w-2.5" /> Trap
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'time',
      header: 'Date & Time',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-white">{row.timestamp}</p>
          <p className="text-[11px] text-slate-400">{row.date}</p>
        </div>
      ),
    },
    {
      key: 'domain',
      header: 'Domain',
      render: (row) => <DomainBadge domain={row.domain} />,
    },
    {
      key: 'description',
      header: 'Alert & Explainable AI',
      render: (row) => (
        <div className="max-w-xs">
          <p className="font-medium text-white">{row.title}</p>
          <p className="truncate text-xs text-slate-400">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'XAI & Details',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAlert(row);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/30 bg-blue-500/15 px-2.5 py-1.5 text-xs font-semibold text-blue-200 transition-colors hover:border-cyan-400/50 hover:bg-blue-500/25 hover:text-white"
        >
          <Eye className="h-3.5 w-3.5" />
          Inspect XAI
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuperAdmin ? 'Security Alerts' : `${primaryDomain} Security Alerts`}
        subtitle={
          isSuperAdmin
            ? `Real-time threat & honeypot notifications across all domains (${newCount} new)`
            : `Real-time threat & honeypot notifications scoped strictly to ${primaryDomain} (${newCount} new)`
        }
        icon={BellRing}
        iconAccent="from-violet-500/25 to-rose-500/25 border-violet-400/35 text-rose-300"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {!isSuperAdmin && primaryDomain && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {primaryDomain} Scope Only
              </span>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-400/25 bg-[#0c1633] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
              Refresh Feed
            </button>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isSuperAdmin
                  ? 'Search alert ID, domain, or description...'
                  : `Search ${primaryDomain} alert ID or description...`
              }
              className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isSuperAdmin && (
              <Dropdown
                label="Domain"
                value={domainFilter}
                onChange={setDomainFilter}
                options={[
                  {label: 'All Domains', value: 'All'},
                  {label: 'Government', value: 'Government'},
                  {label: 'Banking', value: 'Banking'},
                  {label: 'Healthcare', value: 'Healthcare'},
                ]}
              />
            )}

            <Dropdown
              label="Status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as 'All' | AlertStatus)}
              options={[
                {label: 'All Statuses', value: 'All'},
                {label: 'New', value: 'New'},
                {label: 'Investigating', value: 'Investigating'},
                {label: 'Resolved', value: 'Resolved'},
              ]}
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {SEVERITY_PILLS.map((sev) => {
                const active = severityFilter === sev;
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                        : 'border border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/40 hover:text-white'
                    }`}
                  >
                    {sev}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-4 sm:p-5">
        <DataTable
          columns={columns}
          data={filteredAlerts}
          rowKey={(row) => row.id}
          isLoading={isRefreshing}
          onRowClick={(row) => setSelectedAlert(row)}
          emptyTitle="No alerts match these filters"
          emptyDescription="Reset your search query, severity, or status filter to view alerts."
        />
      </div>

      {/* Alert Details + Explainable AI Modal */}
      <ModalDialog
        open={Boolean(selectedAlert)}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.title ?? ''}
        subtitle={
          selectedAlert
            ? `${selectedAlert.id} • ${selectedAlert.date} at ${selectedAlert.timestamp}`
            : ''
        }
        maxWidthClass="max-w-2xl"
        footer={
          selectedAlert && (
            <>
              <button
                type="button"
                onClick={() => updateAlertStatus(selectedAlert.id, 'Investigating')}
                className="rounded-xl border border-violet-400/40 bg-violet-500/20 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
              >
                Mark Investigating
              </button>
              <button
                type="button"
                onClick={() => updateAlertStatus(selectedAlert.id, 'Resolved')}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
              >
                Mark Resolved
              </button>
            </>
          )
        }
      >
        {selectedAlert && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <DomainBadge domain={selectedAlert.domain} />
              <SeverityBadge severity={selectedAlert.severity} />
              <StatusBadge status={selectedAlert.status} />
              <RiskScoreBadge score={selectedAlert.riskScore} />
              {selectedAlert.isHoneypot && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                  <Flame className="h-3 w-3" /> AI Honeypot Trap
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-200">{selectedAlert.description}</p>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400">Source IP</p>
                <p className="font-mono text-sm text-cyan-300">{selectedAlert.sourceIp}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Origin Location</p>
                <p className="text-sm text-white">{selectedAlert.location}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Affected Asset</p>
                <p className="text-sm font-semibold text-white">{selectedAlert.affectedAsset}</p>
              </div>
            </div>

            {selectedAlert.xai ? (
              <ExplainableAiPanel xai={selectedAlert.xai} />
            ) : (
              <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <BrainCircuit className="h-3.5 w-3.5" /> AI Recommended Action
                </p>
                <p className="mt-1 text-sm text-slate-100">{selectedAlert.recommendedAction}</p>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
