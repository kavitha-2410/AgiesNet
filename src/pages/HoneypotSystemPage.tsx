import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  Flame,
  Plus,
  Power,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {DomainBadge, RiskScoreBadge} from '../components/AlertBadges';
import {PageHeader, StatCard} from '../components/DashboardCards';
import ExplainableAiPanel from '../components/ExplainableAiPanel';
import ModalDialog from '../components/ModalDialog';
import DataTable, {type TableColumn} from '../components/Tables';
import {
  appendDemoAuditLog,
  buildDemoHoneypotTrigger,
  loadDemoHoneypots,
  saveDemoHoneypots,
} from '../data/demoData';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import {cyberApi, isBackendUnavailableError} from '../services/api';
import type {HoneypotDecoy, HoneypotHit, SecurityAlert, SecurityDomain} from '../types/cyber';

export default function HoneypotSystemPage() {
  const {user, isSuperAdmin, allowedDomains, primaryDomain} = useAuth();
  const {showToast} = useToast();

  const [decoys, setDecoys] = useState<HoneypotDecoy[]>([]);
  const [hits, setHits] = useState<HoneypotHit[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [domainFilter, setDomainFilter] = useState<'All' | SecurityDomain>('All');

  // Deploy new decoy modal
  const [deployOpen, setDeployOpen] = useState(false);
  const [newDecoy, setNewDecoy] = useState<{
    domain: SecurityDomain;
    name: string;
    resourceType: string;
    decoyIdentifier: string;
    classification: string;
    baitValue: string;
  }>({
    domain: primaryDomain ?? 'Government',
    name: '',
    resourceType: 'Fake Record Trap',
    decoyIdentifier: '',
    classification: 'High-Value Bait',
    baitValue: '',
  });

  // Triggered Alert + XAI Modal
  const [triggeredAlert, setTriggeredAlert] = useState<SecurityAlert | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadHoneypots = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cyberApi.getHoneypots();
      setIsDemoMode(false);
      setDecoys(data.decoys);
      setHits(data.hits);
    } catch (err) {
      if (isBackendUnavailableError(err) || true) {
        const demo = loadDemoHoneypots();
        setIsDemoMode(true);
        setDecoys(demo.decoys);
        setHits(demo.hits);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setDomainFilter('All');
    setNewDecoy((prev) => ({...prev, domain: primaryDomain ?? 'Government'}));
    loadHoneypots();
  }, [loadHoneypots, primaryDomain]);

  const visibleDecoys = useMemo(
    () =>
      decoys.filter(
        (d) =>
          allowedDomains.includes(d.domain) &&
          (!isSuperAdmin || domainFilter === 'All' || d.domain === domainFilter),
      ),
    [decoys, allowedDomains, isSuperAdmin, domainFilter],
  );

  const visibleHits = useMemo(
    () =>
      hits.filter(
        (h) =>
          allowedDomains.includes(h.domain) &&
          (!isSuperAdmin || domainFilter === 'All' || h.domain === domainFilter),
      ),
    [hits, allowedDomains, isSuperAdmin, domainFilter],
  );

  const handleToggleDecoy = async (decoy: HoneypotDecoy) => {
    setBusyId(decoy.id);
    try {
      if (isDemoMode) {
        const nextStatus: HoneypotDecoy['status'] =
          decoy.status === 'Disabled' ? 'Active' : 'Disabled';
        const updatedDecoys = decoys.map((item) =>
          item.id === decoy.id ? {...item, status: nextStatus} : item,
        );
        setDecoys(updatedDecoys);
        saveDemoHoneypots(updatedDecoys, hits);
        showToast(
          nextStatus === 'Active' ? 'Honeypot Armed' : 'Honeypot Disabled',
          `${decoy.name} is now ${nextStatus}.`,
          'info',
        );
        return;
      }
      const res = await cyberApi.toggleHoneypot(decoy.id);
      setDecoys((prev) =>
        prev.map((item) => (item.id === decoy.id ? {...item, status: res.status} : item)),
      );
      showToast(
        res.status === 'Active' ? 'Honeypot Armed' : 'Honeypot Disabled',
        `${decoy.name} is now ${res.status}.`,
        'info',
      );
    } catch (err) {
      showToast('Action Failed', err instanceof Error ? err.message : 'Toggle failed', 'warning');
    } finally {
      setBusyId(null);
    }
  };

  const handleTriggerDecoy = async (decoy: HoneypotDecoy) => {
    setBusyId(decoy.id);
    try {
      if (isDemoMode) {
        const {alert, hit, timestamp} = buildDemoHoneypotTrigger(decoy);
        const updatedDecoys = decoys.map((item) =>
          item.id === decoy.id
            ? {
                ...item,
                status: 'Triggered' as const,
                hitCount: item.hitCount + 1,
                lastTriggeredAt: timestamp,
              }
            : item,
        );
        const updatedHits = [hit, ...hits];
        setDecoys(updatedDecoys);
        setHits(updatedHits);
        saveDemoHoneypots(updatedDecoys, updatedHits);
        appendDemoAuditLog({
          user: user?.email ?? 'demo@cybershield.ai',
          userName: user?.name ?? 'Demo Operator',
          role: user ? ROLES[user.role].label : 'Super Admin',
          domain: decoy.domain,
          category: 'SECURITY_ACTION',
          action: `Honeypot triggered: ${decoy.name}`,
          resource: decoy.decoyIdentifier,
          outcome: 'Blocked',
          ipAddress: hit.sourceIp,
          details: alert.description,
        });
        setTriggeredAlert(alert);
        showToast(
          'HONEYPOT TRIPWIRE TRIGGERED!',
          `Instant Critical Alert ${alert.id} created in ${decoy.domain}.`,
          'warning',
        );
        return;
      }
      const res = await cyberApi.triggerHoneypot(decoy.id);
      setTriggeredAlert(res.alert);
      await loadHoneypots();
      showToast(
        'HONEYPOT TRIPWIRE TRIGGERED!',
        `Instant Critical Alert ${res.alert.id} created in ${decoy.domain}.`,
        'warning',
      );
    } catch (err) {
      showToast('Trigger Failed', err instanceof Error ? err.message : 'Error', 'warning');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeploySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDecoy.name.trim() || !newDecoy.decoyIdentifier.trim()) {
      showToast('Missing Fields', 'Provide a decoy name and resource identifier.', 'warning');
      return;
    }
    try {
      if (isDemoMode) {
        const prefix = newDecoy.domain.slice(0, 3).toUpperCase();
        const created: HoneypotDecoy = {
          id: `HP-${prefix}-${Math.floor(10 + Math.random() * 89)}`,
          domain: newDecoy.domain,
          name: newDecoy.name.trim(),
          resourceType: newDecoy.resourceType.trim() || 'Fake Record Trap',
          decoyIdentifier: newDecoy.decoyIdentifier.trim(),
          classification: newDecoy.classification.trim() || 'High-Value Bait',
          baitValue:
            newDecoy.baitValue.trim() ||
            `Synthetic ${newDecoy.domain} deception asset armed for intruder detection.`,
          status: 'Active',
          hitCount: 0,
          lastTriggeredAt: null,
          createdAt: new Date().toISOString(),
        };
        const updatedDecoys = [created, ...decoys];
        setDecoys(updatedDecoys);
        saveDemoHoneypots(updatedDecoys, hits);
        appendDemoAuditLog({
          user: user?.email ?? 'demo@cybershield.ai',
          userName: user?.name ?? 'Demo Operator',
          role: user ? ROLES[user.role].label : 'Super Admin',
          domain: created.domain,
          category: 'SECURITY_ACTION',
          action: `Deployed AI Honeypot decoy: ${created.name}`,
          resource: created.decoyIdentifier,
          outcome: 'Success',
          details: created.baitValue,
        });
        setDeployOpen(false);
        setNewDecoy({
          domain: primaryDomain ?? 'Government',
          name: '',
          resourceType: 'Fake Record Trap',
          decoyIdentifier: '',
          classification: 'High-Value Bait',
          baitValue: '',
        });
        showToast('Decoy Deployed', `${created.name} armed in ${created.domain}.`, 'success');
        return;
      }
      const {decoy} = await cyberApi.deployHoneypot(newDecoy);
      setDecoys((prev) => [decoy, ...prev]);
      setDeployOpen(false);
      setNewDecoy({
        domain: primaryDomain ?? 'Government',
        name: '',
        resourceType: 'Fake Record Trap',
        decoyIdentifier: '',
        classification: 'High-Value Bait',
        baitValue: '',
      });
      showToast('Decoy Deployed', `${decoy.name} armed in ${decoy.domain}.`, 'success');
    } catch (err) {
      showToast('Deployment Failed', err instanceof Error ? err.message : 'Error', 'warning');
    }
  };

  const totalHitsCount = visibleDecoys.reduce((acc, d) => acc + d.hitCount, 0);
  const triggeredCount = visibleDecoys.filter((d) => d.status === 'Triggered').length;
  const activeCount = visibleDecoys.filter((d) => d.status !== 'Disabled').length;

  const hitColumns: TableColumn<HoneypotHit>[] = [
    {
      key: 'createdAt',
      header: 'Timestamp',
      render: (row) => <span className="font-mono text-xs text-cyan-300">{row.createdAt}</span>,
    },
    {
      key: 'domain',
      header: 'Domain',
      render: (row) => <DomainBadge domain={row.domain} />,
    },
    {
      key: 'decoy',
      header: 'Decoy Resource',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-white">{row.decoyName}</p>
          <p className="text-[11px] text-slate-400">{row.actionAttempted}</p>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Suspicious Actor & IP',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-rose-200">{row.actor}</p>
          <p className="font-mono text-[11px] text-slate-400">
            {row.sourceIp} • {row.location}
          </p>
        </div>
      ),
    },
    {
      key: 'alert',
      header: 'Alert & Risk',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs text-amber-300">{row.alertId}</span>
          <RiskScoreBadge score={row.riskScore} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuperAdmin ? 'AI Honeypot System' : `${primaryDomain} AI Honeypot`}
        subtitle={
          isSuperAdmin
            ? 'Deploy decoy records & fake resources across domains to trap unauthorized access'
            : `Decoy records & deception traps scoped strictly to ${primaryDomain}`
        }
        icon={Flame}
        iconAccent="from-amber-500/25 to-rose-600/25 border-amber-400/35 text-amber-300"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {isDemoMode && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
                Demo Deception Data
              </span>
            )}
            {!isSuperAdmin && primaryDomain && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {primaryDomain} Scope Only
              </span>
            )}
            <button
              type="button"
              onClick={() => setDeployOpen(true)}
              className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Deploy New Decoy
            </button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Armed Decoys"
          value={activeCount}
          subtitle="Active deception traps"
          icon={Target}
          accent="cyan"
        />
        <StatCard
          title="Triggered Traps"
          value={triggeredCount}
          subtitle="Recent unauthorized hits"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title="Total Trap Hits"
          value={totalHitsCount}
          subtitle="Instant alerts generated"
          icon={ShieldAlert}
          accent="red"
        />
        <StatCard
          title="Detection Precision"
          value="100%"
          subtitle="Zero false positives"
          icon={Radar}
          accent="emerald"
        />
      </div>

      {/* Super Admin Domain Filter */}
      {isSuperAdmin && (
        <div className="glass-card flex flex-wrap items-center gap-2 rounded-2xl border border-blue-400/25 p-4">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Domain Filter:
          </span>
          {(['All', 'Government', 'Banking', 'Healthcare'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomainFilter(d)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                domainFilter === d
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      {/* Decoy Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visibleDecoys.map((decoy) => {
          const statusStyle =
            decoy.status === 'Triggered'
              ? 'border-rose-500/45 bg-rose-500/15 text-rose-200'
              : decoy.status === 'Active'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-500/40 bg-slate-500/15 text-slate-300';

          return (
            <div
              key={decoy.id}
              className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl border border-blue-400/25 p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DomainBadge domain={decoy.domain} />
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle}`}
                  >
                    ● {decoy.status}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-white">{decoy.name}</h3>
                <p className="mt-1 text-xs font-medium text-cyan-300">{decoy.resourceType}</p>
                <p className="mt-2 rounded-lg border border-white/10 bg-[#060d20]/80 px-2.5 py-1.5 font-mono text-[11px] text-slate-300">
                  {decoy.decoyIdentifier}
                </p>
                <p className="mt-2.5 text-xs text-slate-300">{decoy.baitValue}</p>
              </div>

              <div className="mt-4 space-y-3 border-t hairline-divider pt-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Hits: <strong className="text-white">{decoy.hitCount}</strong></span>
                  <span>
                    {decoy.lastTriggeredAt ? `Last: ${decoy.lastTriggeredAt}` : 'Untouched'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === decoy.id || decoy.status === 'Disabled'}
                    onClick={() => handleTriggerDecoy(decoy)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 px-3 py-2 text-xs font-semibold text-white shadow transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Simulate Decoy Access
                  </button>
                  <button
                    type="button"
                    disabled={busyId === decoy.id}
                    onClick={() => handleToggleDecoy(decoy)}
                    title={decoy.status === 'Disabled' ? 'Enable decoy' : 'Disable decoy'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400/40 hover:text-white"
                  >
                    <Power className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Forensic Honeypot Hits Table */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-white">
          Honeypot Intrusion Log &amp; Instant Alerts
        </h2>
        <DataTable
          columns={hitColumns}
          data={visibleHits}
          rowKey={(r) => r.id}
          isLoading={loading}
          emptyTitle="No honeypot hits recorded"
          emptyDescription="Use 'Simulate Decoy Access' on any armed trap to test instant alert & XAI generation."
        />
      </div>

      {/* Deploy New Decoy Modal */}
      <ModalDialog
        open={deployOpen}
        onClose={() => setDeployOpen(false)}
        title="Deploy AI Honeypot Decoy"
        subtitle="Create a synthetic record or fake API trap monitored by CyberShield AI"
      >
        <form onSubmit={handleDeploySubmit} className="space-y-4">
          {isSuperAdmin && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Target Domain</label>
              <select
                value={newDecoy.domain}
                onChange={(e) =>
                  setNewDecoy((p) => ({...p, domain: e.target.value as SecurityDomain}))
                }
                className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="Government">Government</option>
                <option value="Banking">Banking</option>
                <option value="Healthcare">Healthcare</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Decoy Name</label>
            <input
              type="text"
              value={newDecoy.name}
              onChange={(e) => setNewDecoy((p) => ({...p, name: e.target.value}))}
              placeholder="e.g. Fake Ministry Land Deed #LR-777-TRAP"
              className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Resource Type
              </label>
              <input
                type="text"
                value={newDecoy.resourceType}
                onChange={(e) => setNewDecoy((p) => ({...p, resourceType: e.target.value}))}
                className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Classification
              </label>
              <input
                type="text"
                value={newDecoy.classification}
                onChange={(e) => setNewDecoy((p) => ({...p, classification: e.target.value}))}
                className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Decoy Path / Record Identifier
            </label>
            <input
              type="text"
              value={newDecoy.decoyIdentifier}
              onChange={(e) => setNewDecoy((p) => ({...p, decoyIdentifier: e.target.value}))}
              placeholder="e.g. /api/internal/decoy-vault-dump"
              className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 font-mono text-sm text-cyan-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Bait Description
            </label>
            <input
              type="text"
              value={newDecoy.baitValue}
              onChange={(e) => setNewDecoy((p) => ({...p, baitValue: e.target.value}))}
              placeholder="Describe the fake sensitive payload used to attract attackers"
              className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeployOpen(false)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-cyber rounded-xl px-5 py-2 text-xs font-semibold text-white"
            >
              Deploy &amp; Arm Decoy
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Instant Triggered Alert + XAI Breakdown Modal */}
      <ModalDialog
        open={Boolean(triggeredAlert)}
        onClose={() => setTriggeredAlert(null)}
        title={triggeredAlert?.title ?? 'Honeypot Trap Triggered'}
        subtitle={
          triggeredAlert
            ? `Instant Alert ${triggeredAlert.id} • ${triggeredAlert.location} (${triggeredAlert.sourceIp})`
            : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {triggeredAlert && triggeredAlert.xai && (
          <div className="space-y-4">
            <p className="text-sm text-slate-200">{triggeredAlert.description}</p>
            <ExplainableAiPanel xai={triggeredAlert.xai} />
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
