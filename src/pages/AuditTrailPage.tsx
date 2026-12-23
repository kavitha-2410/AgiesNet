import {useCallback, useEffect, useState} from 'react';
import {
  ClipboardList,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {DomainBadge} from '../components/AlertBadges';
import {PageHeader} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import ModalDialog from '../components/ModalDialog';
import DataTable, {type TableColumn} from '../components/Tables';
import {appendDemoAuditLog, loadDemoAuditLogs} from '../data/demoData';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import {cyberApi, isBackendUnavailableError} from '../services/api';
import type {AuditCategory, AuditLogEntry} from '../types/cyber';
import {downloadCsvReport, downloadTextReportAsPdfPreview} from '../utils/exportUtils';

const CATEGORY_PILLS: Array<{id: 'All' | AuditCategory; label: string}> = [
  {id: 'All', label: 'All Events'},
  {id: 'AUTH', label: 'Logins & Logouts'},
  {id: 'DATA_ACCESS', label: 'Data Access'},
  {id: 'DOWNLOAD', label: 'Downloads'},
  {id: 'MODIFICATION', label: 'Modifications'},
  {id: 'SECURITY_ACTION', label: 'Security Actions'},
];

export default function AuditTrailPage() {
  const {user, isSuperAdmin, allowedDomains, primaryDomain} = useAuth();
  const {showToast} = useToast();

  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AuditCategory>('All');
  const [outcomeFilter, setOutcomeFilter] = useState('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const filterDemoLogs = useCallback(
    (source: AuditLogEntry[]) => {
      const q = searchQuery.trim().toLowerCase();
      return source.filter((entry) => {
        if (!isSuperAdmin && entry.domain !== 'System' && !allowedDomains.includes(entry.domain)) {
          return false;
        }
        if (!isSuperAdmin && entry.domain === 'System') {
          return false;
        }
        if (isSuperAdmin && domainFilter !== 'All' && entry.domain !== domainFilter) {
          return false;
        }
        if (categoryFilter !== 'All' && (entry.category ?? 'SECURITY_ACTION') !== categoryFilter) {
          return false;
        }
        if (outcomeFilter !== 'All' && entry.outcome !== outcomeFilter) {
          return false;
        }
        if (q) {
          const hay = [
            entry.id,
            entry.user,
            entry.userName ?? '',
            entry.role,
            entry.domain,
            entry.category ?? '',
            entry.action,
            entry.resource ?? '',
            entry.ipAddress,
            entry.details ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    },
    [searchQuery, categoryFilter, outcomeFilter, domainFilter, isSuperAdmin, allowedDomains],
  );

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cyberApi.getAuditLogs({
        search: searchQuery,
        category: categoryFilter,
        outcome: outcomeFilter,
        domain: isSuperAdmin ? domainFilter : 'All',
      });
      setIsDemoMode(false);
      setLogs(data.logs);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        setIsDemoMode(true);
        setLogs(filterDemoLogs(loadDemoAuditLogs()));
      } else {
        setIsDemoMode(true);
        setLogs(filterDemoLogs(loadDemoAuditLogs()));
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, outcomeFilter, domainFilter, isSuperAdmin, filterDemoLogs]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const recordExportEvent = async (action: string, resource: string) => {
    const scopeDomain = isSuperAdmin ? 'System' : allowedDomains[0];
    if (isDemoMode) {
      appendDemoAuditLog({
        user: user?.email ?? 'demo@cybershield.ai',
        userName: user?.name ?? 'Demo Operator',
        role: user ? ROLES[user.role].label : 'Super Admin',
        domain: scopeDomain,
        category: 'DOWNLOAD',
        action,
        resource,
        outcome: 'Success',
      });
      return;
    }
    await cyberApi
      .recordAuditEvent({
        category: 'DOWNLOAD',
        action,
        resource,
        domain: scopeDomain,
        outcome: 'Success',
      })
      .catch(() => {
        appendDemoAuditLog({
          user: user?.email ?? 'demo@cybershield.ai',
          userName: user?.name ?? 'Demo Operator',
          role: user ? ROLES[user.role].label : 'Super Admin',
          domain: scopeDomain,
          category: 'DOWNLOAD',
          action,
          resource,
          outcome: 'Success',
        });
      });
  };

  const handleExportCsv = async () => {
    const exportRows = logs.length > 0 ? logs : filterDemoLogs(loadDemoAuditLogs());
    downloadCsvReport(
      `cybershield-audit-trail-${isSuperAdmin ? 'all' : primaryDomain?.toLowerCase()}`,
      ['ID', 'Timestamp', 'User', 'Role', 'Domain', 'Category', 'Action', 'Resource', 'Outcome', 'IP'],
      exportRows.map((l) => [
        l.id,
        l.timestamp,
        l.user,
        l.role,
        l.domain,
        l.category ?? 'SECURITY_ACTION',
        l.action,
        l.resource ?? '-',
        l.outcome,
        l.ipAddress,
      ]),
    );
    await recordExportEvent(
      `Exported Audit Trail CSV (${exportRows.length} records)`,
      'Audit Trail Archive',
    );
    showToast('Audit CSV Exported', `Downloaded ${exportRows.length} audit trail records.`, 'success');
    loadLogs();
  };

  const handleExportPdf = async () => {
    const exportRows = logs.length > 0 ? logs : filterDemoLogs(loadDemoAuditLogs());
    downloadTextReportAsPdfPreview(
      `Audit-Trail-${isSuperAdmin ? 'All-Domains' : primaryDomain}`,
      'Current Filtered History',
      [],
      exportRows,
      isSuperAdmin ? 'All 3 Domains + System' : `${primaryDomain} Scope Only`,
    );
    await recordExportEvent(
      `Exported Audit Trail PDF (${exportRows.length} records)`,
      'Audit Compliance Report',
    );
    showToast('Audit PDF Generated', `Downloaded PDF report with ${exportRows.length} records.`, 'success');
    loadLogs();
  };

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => <span className="font-mono text-xs text-cyan-300">{row.timestamp}</span>,
    },
    {
      key: 'user',
      header: 'User Details',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-white">{row.userName ?? row.user}</p>
          <p className="text-[11px] text-slate-400">
            {row.user} • {row.role}
          </p>
        </div>
      ),
    },
    {
      key: 'domain',
      header: 'Domain',
      render: (row) =>
        row.domain === 'System' ? (
          <span className="rounded-md border border-slate-500/35 bg-slate-500/15 px-2 py-0.5 text-xs text-slate-200">
            System
          </span>
        ) : (
          <DomainBadge domain={row.domain} />
        ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] text-indigo-200">
          {row.category ?? 'SECURITY_ACTION'}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Activity & Resource',
      render: (row) => (
        <div className="max-w-xs">
          <p className="text-xs font-medium text-white">{row.action}</p>
          {row.resource && <p className="truncate text-[11px] text-slate-400">{row.resource}</p>}
        </div>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (row) => (
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            row.outcome === 'Success'
              ? 'bg-emerald-500/20 text-emerald-300'
              : row.outcome === 'Blocked'
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          {row.outcome}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuperAdmin ? 'Audit Trail & Activity History' : `${primaryDomain} Audit Trail`}
        subtitle={
          isSuperAdmin
            ? 'Immutable SQLite log of logins, logouts, data access, downloads, modifications & security actions'
            : `Searchable activity history & compliance logs scoped to ${primaryDomain}`
        }
        icon={ClipboardList}
        iconAccent="from-indigo-500/25 to-cyan-500/25 border-indigo-400/35 text-cyan-300"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {isDemoMode && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
                Demo History Data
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
              onClick={handleExportPdf}
              className="btn-cyan-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Audit PDF
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Audit CSV
            </button>
          </div>
        }
      />

      {/* Search & Filters */}
      <div className="glass-card space-y-4 rounded-2xl border border-blue-400/25 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user, action, resource, IP address, or log ID..."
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
                  {label: 'System', value: 'System'},
                ]}
              />
            )}

            <Dropdown
              label="Outcome"
              value={outcomeFilter}
              onChange={setOutcomeFilter}
              options={[
                {label: 'All Outcomes', value: 'All'},
                {label: 'Success', value: 'Success'},
                {label: 'Blocked', value: 'Blocked'},
                {label: 'Flagged', value: 'Flagged'},
              ]}
            />

            <button
              type="button"
              onClick={loadLogs}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/25 bg-[#0c1633] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_PILLS.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setCategoryFilter(pill.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                categoryFilter === pill.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/40 hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-4 sm:p-5">
        <DataTable
          columns={columns}
          data={logs}
          rowKey={(r) => r.id}
          isLoading={loading}
          onRowClick={(r) => setSelectedLog(r)}
          emptyTitle="No matching audit events"
          emptyDescription="Adjust your search term, category, or outcome filter."
        />
      </div>

      {/* Log Detail Modal */}
      <ModalDialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={selectedLog?.action ?? 'Audit Event'}
        subtitle={selectedLog ? `${selectedLog.id} • ${selectedLog.timestamp}` : ''}
      >
        {selectedLog && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="text-slate-400">Operator</p>
                <p className="font-semibold text-white">{selectedLog.userName ?? selectedLog.user}</p>
                <p className="text-slate-400">{selectedLog.user}</p>
              </div>
              <div>
                <p className="text-slate-400">Role &amp; Domain</p>
                <p className="font-semibold text-cyan-300">{selectedLog.role}</p>
                <p className="text-slate-300">{selectedLog.domain}</p>
              </div>
              <div>
                <p className="text-slate-400">IP Address</p>
                <p className="font-mono text-white">{selectedLog.ipAddress}</p>
              </div>
              <div>
                <p className="text-slate-400">Category / Outcome</p>
                <p className="font-semibold text-white">
                  {selectedLog.category ?? 'SECURITY_ACTION'} ({selectedLog.outcome})
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/25 p-3.5 text-slate-200">
              <p className="font-semibold text-slate-400">Event Details</p>
              <p className="mt-1">{selectedLog.details ?? selectedLog.action}</p>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
