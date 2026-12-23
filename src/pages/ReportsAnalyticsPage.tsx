import {useEffect, useMemo, useState} from 'react';
import {Download, FileBarChart2, FileSpreadsheet, ShieldCheck} from 'lucide-react';
import {DomainBadge} from '../components/AlertBadges';
import {
  AreaTrendChart,
  DomainComparisonChart,
  ThreatDonutChart,
} from '../components/Charts';
import {PageHeader} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import DataTable, {type TableColumn} from '../components/Tables';
import {appendDemoAuditLog, loadDemoAuditLogs} from '../data/demoData';
import {
  ROLES,
  getAlertsForDomains,
  getDomainAnalyticsComparison,
  getRiskTrendForDomains,
  getThreatTypesForDomains,
} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import {cyberApi} from '../services/api';
import type {AuditLogEntry, SecurityAlert} from '../types/cyber';
import {
  downloadExcelReport,
  downloadTextReportAsPdfPreview,
} from '../utils/exportUtils';

type ReportTab = 'overview' | 'threats' | 'domains' | 'audit';

export default function ReportsAnalyticsPage() {
  const {user, isSuperAdmin, allowedDomains, primaryDomain} = useAuth();
  const {showToast} = useToast();
  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [dateRange, setDateRange] = useState('Last 30 Days');

  const getScopedDemoAuditLogs = () =>
    loadDemoAuditLogs().filter((log) =>
      isSuperAdmin
        ? true
        : log.domain !== 'System' && allowedDomains.includes(log.domain),
    );

  const [scopedAlerts, setScopedAlerts] = useState<SecurityAlert[]>(() =>
    getAlertsForDomains(allowedDomains),
  );
  const [scopedAuditLogs, setScopedAuditLogs] = useState<AuditLogEntry[]>(() =>
    getScopedDemoAuditLogs(),
  );

  useEffect(() => {
    cyberApi
      .getAlerts()
      .then(({alerts}) => setScopedAlerts(alerts))
      .catch(() => setScopedAlerts(getAlertsForDomains(allowedDomains)));

    cyberApi
      .getAuditLogs()
      .then(({logs}) => setScopedAuditLogs(logs))
      .catch(() => setScopedAuditLogs(getScopedDemoAuditLogs()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowedDomains, isSuperAdmin]);

  const riskTrend = useMemo(
    () => getRiskTrendForDomains(allowedDomains, dateRange),
    [allowedDomains, dateRange],
  );
  const threatTypes = useMemo(
    () => getThreatTypesForDomains(allowedDomains, dateRange),
    [allowedDomains, dateRange],
  );
  const analyticsComparison = useMemo(
    () => getDomainAnalyticsComparison(allowedDomains),
    [allowedDomains],
  );

  const scopeLabel = isSuperAdmin ? 'Multi-Domain (All 3 Domains)' : `${primaryDomain} Domain Only`;

  const handleDownloadPdf = async () => {
    const scopeHealth = isSuperAdmin
      ? 'Government (85% Healthy), Banking (78% Healthy), Healthcare (92% Healthy)'
      : `${primaryDomain} Security (${riskTrend.latestRisk}/100 Risk Index)`;

    downloadTextReportAsPdfPreview(
      `${isSuperAdmin ? 'Multi-Domain' : primaryDomain}-${activeTab}-Report`,
      dateRange,
      scopedAlerts,
      scopedAuditLogs,
      scopeHealth,
    );

    const actionText = `Downloaded PDF Security Report (${activeTab}, ${dateRange})`;
    await cyberApi
      .recordAuditEvent({
        category: 'DOWNLOAD',
        action: actionText,
        resource: `${scopeLabel} Report`,
        domain: isSuperAdmin ? 'System' : allowedDomains[0],
        outcome: 'Success',
      })
      .catch(() => {
        appendDemoAuditLog({
          user: user?.email ?? 'demo@cybershield.ai',
          userName: user?.name ?? 'Demo Operator',
          role: user ? ROLES[user.role].label : 'Super Admin',
          domain: isSuperAdmin ? 'System' : allowedDomains[0],
          category: 'DOWNLOAD',
          action: actionText,
          resource: `${scopeLabel} Report`,
          outcome: 'Success',
        });
      });

    showToast(
      'PDF Report Generated',
      `Downloaded ${isSuperAdmin ? 'CyberShield AI' : primaryDomain} (${dateRange}) PDF with ${scopedAlerts.length} alerts & ${scopedAuditLogs.length} audit logs.`,
      'success',
    );
  };

  const handleDownloadExcel = async () => {
    const prefix = isSuperAdmin ? 'all-domains' : primaryDomain?.toLowerCase();
    downloadExcelReport(
      `cybershield-ai-${prefix}-${activeTab}-analytics`,
      `CyberShield AI — ${scopeLabel} (${dateRange})`,
      [
        {
          name: 'Security Alerts',
          headers: [
            'Alert ID',
            'Date',
            'Time',
            'Domain',
            'Title',
            'Severity',
            'Status',
            'Risk Score',
            'Source IP',
          ],
          rows: scopedAlerts.map((a) => [
            a.id,
            a.date,
            a.timestamp,
            a.domain,
            a.title,
            a.severity,
            a.status,
            a.riskScore,
            a.sourceIp,
          ]),
        },
        {
          name: 'Top Threat Analytics',
          headers: ['Threat Category', 'Percentage Share (%)', 'Date Range', 'Scope'],
          rows: threatTypes.map((t) => [t.name, t.value, dateRange, scopeLabel]),
        },
        {
          name: 'Audit History',
          headers: ['Log ID', 'Timestamp', 'User', 'Role', 'Domain', 'Category', 'Action', 'Outcome', 'IP'],
          rows: scopedAuditLogs.map((l) => [
            l.id,
            l.timestamp,
            l.user,
            l.role,
            l.domain,
            l.category ?? 'SECURITY_ACTION',
            l.action,
            l.outcome,
            l.ipAddress,
          ]),
        },
      ],
    );

    const actionText = `Exported Excel Security Report (${activeTab}, ${dateRange})`;
    await cyberApi
      .recordAuditEvent({
        category: 'DOWNLOAD',
        action: actionText,
        resource: `${scopeLabel} Spreadsheet`,
        domain: isSuperAdmin ? 'System' : allowedDomains[0],
        outcome: 'Success',
      })
      .catch(() => {
        appendDemoAuditLog({
          user: user?.email ?? 'demo@cybershield.ai',
          userName: user?.name ?? 'Demo Operator',
          role: user ? ROLES[user.role].label : 'Super Admin',
          domain: isSuperAdmin ? 'System' : allowedDomains[0],
          category: 'DOWNLOAD',
          action: actionText,
          resource: `${scopeLabel} Spreadsheet`,
          outcome: 'Success',
        });
      });

    showToast(
      'Excel Workbook Exported',
      `Downloaded multi-sheet .xls with ${scopedAlerts.length} alerts, threat analytics & ${scopedAuditLogs.length} audit logs.`,
      'success',
    );
  };

  const auditColumns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'id',
      header: 'Log ID',
      render: (row) => <span className="font-mono text-xs text-cyan-300">{row.id}</span>,
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => <span className="font-mono text-xs text-slate-300">{row.timestamp}</span>,
    },
    {
      key: 'user',
      header: 'User / Actor',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-white">{row.user}</p>
          <p className="text-[11px] text-slate-400">{row.role}</p>
        </div>
      ),
    },
    {
      key: 'domain',
      header: 'Scope',
      render: (row) =>
        row.domain === 'System' ? (
          <span className="rounded-md border border-slate-500/30 bg-slate-500/15 px-2 py-0.5 text-xs text-slate-300">
            System
          </span>
        ) : (
          <DomainBadge domain={row.domain} />
        ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => <span className="text-xs text-slate-200">{row.action}</span>,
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

  const tabs: Array<{id: ReportTab; label: string}> = [
    {id: 'overview', label: 'Overview'},
    {id: 'threats', label: 'Threat Reports'},
    {id: 'domains', label: isSuperAdmin ? 'Domain Reports' : `${primaryDomain} Assets`},
    {id: 'audit', label: 'Audit Logs'},
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuperAdmin ? 'Reports & Analytics' : `${primaryDomain} Reports & Analytics`}
        subtitle={
          isSuperAdmin
            ? 'Cross-domain insights, compliance telemetry, and downloadable security reports'
            : `Compliance telemetry and security reports scoped strictly to ${primaryDomain}`
        }
        icon={FileBarChart2}
        iconAccent="from-blue-500/25 to-indigo-600/25 border-blue-400/35 text-blue-300"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {!isSuperAdmin && primaryDomain && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {primaryDomain} Scope Only
              </span>
            )}
            <Dropdown
              value={dateRange}
              onChange={setDateRange}
              options={[
                {label: 'Last 7 Days', value: 'Last 7 Days'},
                {label: 'Last 30 Days', value: 'Last 30 Days'},
                {label: 'Last 90 Days', value: 'Last 90 Days'},
              ]}
            />
          </div>
        }
      />

      {/* Tabs + Download Buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/40'
                  : 'border border-white/10 bg-[#0b1530] text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="btn-cyan-cyber inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadExcel}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-950/50 transition-all hover:brightness-110"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Download Excel
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-card rounded-2xl border border-indigo-400/25 p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Risk Score Trend</h2>
                <p className="text-xs text-slate-400">
                  {scopeLabel} AI threat index ({dateRange})
                </p>
              </div>
              <span className="rounded-lg border border-indigo-400/35 bg-indigo-500/20 px-3 py-1 font-mono text-xs font-semibold text-indigo-200">
                Risk: {riskTrend.latestRisk}
              </span>
            </div>
            <AreaTrendChart
              data={riskTrend.data}
              stroke="#8b5cf6"
              gradientId="reportRiskGrad"
              primaryLabel="Risk Index"
              height={250}
            />
          </div>

          <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-white">Top Threat Analytics</h2>
            <p className="mb-4 text-xs text-slate-400">
              Classification breakdown within {scopeLabel} ({dateRange})
            </p>
            <ThreatDonutChart data={threatTypes} />
          </div>
        </div>
      )}

      {activeTab === 'threats' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-bold text-white">Top Threat Distribution</h2>
            <p className="mb-4 text-xs text-slate-400">
              AI anomaly engine share ({scopeLabel})
            </p>
            <ThreatDonutChart data={threatTypes} />
          </div>

          <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-bold text-white">Key Threat Insights</h2>
            <div className="mt-4 space-y-3">
              {scopedAlerts.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{a.title}</p>
                    <p className="text-xs text-slate-400">
                      {a.domain} • {a.recommendedAction}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-rose-300">
                    {a.riskScore}/100
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'domains' && (
        <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-white">
            {isSuperAdmin
              ? 'Domain-Wise Security Analytics'
              : `${primaryDomain} Asset Security Breakdown`}
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            {isSuperAdmin
              ? 'Detected threats vs automated blocks across Government, Banking & Healthcare'
              : `Detected threats vs automated blocks across ${primaryDomain} protected assets`}
          </p>
          <DomainComparisonChart data={analyticsComparison} height={290} />
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-white">
            {isSuperAdmin
              ? 'Compliance & Security Audit Logs'
              : `${primaryDomain} Compliance & Audit Logs`}
          </h2>
          <DataTable columns={auditColumns} data={scopedAuditLogs} rowKey={(r) => r.id} />
        </div>
      )}
    </div>
  );
}
