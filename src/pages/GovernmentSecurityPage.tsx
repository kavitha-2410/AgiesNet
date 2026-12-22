import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  AlertTriangle,
  Database,
  FileWarning,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import {SeverityBadge} from '../components/AlertBadges';
import {AreaTrendChart} from '../components/Charts';
import {PageHeader, StatCard} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import ModalDialog from '../components/ModalDialog';
import DataTable, {type TableColumn} from '../components/Tables';
import {
  GOVERNMENT_ACTIVITIES,
  GOVERNMENT_ALERTS,
  GOVERNMENT_TREND_DATA,
} from '../data/governmentData';
import type {DomainActivityRecord} from '../types/cyber';

export default function GovernmentSecurityPage() {
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [filterType, setFilterType] = useState<'all' | 'land' | 'exam'>('all');
  const [selectedActivity, setSelectedActivity] = useState<DomainActivityRecord | null>(null);

  const govAlerts = GOVERNMENT_ALERTS;

  const filteredActivities = useMemo(() => {
    if (filterType === 'land') {
      return GOVERNMENT_ACTIVITIES.filter((a) => a.resource.toLowerCase().includes('land') || a.resource.toLowerCase().includes('registry'));
    }
    if (filterType === 'exam') {
      return GOVERNMENT_ACTIVITIES.filter((a) => a.resource.toLowerCase().includes('exam'));
    }
    return GOVERNMENT_ACTIVITIES;
  }, [filterType]);

  const columns: TableColumn<DomainActivityRecord>[] = [
    {
      key: 'actor',
      header: 'User / Node',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.actor}</p>
          <p className="font-mono text-xs text-slate-400">{row.ipAddress}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Monitored Event',
      render: (row) => (
        <div>
          <p className="text-slate-200">{row.action}</p>
          <p className="text-xs text-cyan-300">{row.resource}</p>
        </div>
      ),
    },
    {
      key: 'risk',
      header: 'Risk',
      render: (row) => <SeverityBadge severity={row.riskLevel} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="rounded-lg border border-blue-400/25 bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-200">
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Government Security"
        subtitle="Land Records & Examination Data Protection"
        icon={Landmark}
        iconAccent="from-cyan-500/25 to-blue-600/25 border-cyan-400/35 text-cyan-300"
        actions={
          <Dropdown
            value={dateRange}
            onChange={setDateRange}
            options={[
              {label: 'Last 7 Days', value: 'Last 7 Days'},
              {label: 'Last 30 Days', value: 'Last 30 Days'},
              {label: 'Last 24 Hours', value: 'Last 24 Hours'},
            ]}
          />
        }
      />

      {/* 3 KPI Cards matching reference image 4 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Total Land Records"
          value="2,340"
          delta="+6%"
          trend="up"
          subtitle="Digitally signed registries"
          icon={Database}
          accent="cyan"
        />
        <StatCard
          title="Suspicious Activities"
          value="48"
          delta="+12%"
          trend="up"
          subtitle="Unauthorized & exam probes"
          icon={FileWarning}
          accent="amber"
        />
        <StatCard
          title="Risk Score"
          value="72 /100"
          badgeText="High"
          subtitle="Elevated exam season monitoring"
          icon={ShieldAlert}
          accent="red"
        />
      </div>

      {/* Middle Row: Land Records Access Trend + Recent Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl border border-cyan-400/25 p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Land Records Access Trend
              </h2>
              <p className="text-xs text-slate-400">
                Registry access volume &amp; anomaly spikes ({dateRange})
              </p>
            </div>
          </div>
          <AreaTrendChart
            data={GOVERNMENT_TREND_DATA[dateRange]}
            stroke="#38bdf8"
            gradientId="govAccessGrad"
            primaryLabel="Land Record Queries"
          />
        </div>

        <div className="glass-card flex flex-col rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Alerts</h2>
            <Link to="/alerts" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {govAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#08122b]/80 p-3.5"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/20 text-rose-300">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-white">{alert.title}</p>
                    <SeverityBadge severity={alert.severity} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {alert.affectedAsset} • {alert.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Suspicious Record Modifications & Examination Data Access Monitoring */}
      <div className="glass-card rounded-2xl border border-blue-400/25 p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Suspicious Record Modifications &amp; Examination Data Monitoring
            </h2>
            <p className="text-xs text-slate-400">
              Click any event row to inspect digital signature &amp; mitigation details
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                {id: 'all', label: 'All Events'},
                {id: 'land', label: 'Land Records'},
                {id: 'exam', label: 'Examination Data'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filterType === tab.id
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/45'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredActivities}
          rowKey={(row) => row.id}
          onRowClick={(row) => setSelectedActivity(row)}
        />
      </div>

      <ModalDialog
        open={Boolean(selectedActivity)}
        onClose={() => setSelectedActivity(null)}
        title={selectedActivity?.action ?? ''}
        subtitle={`${selectedActivity?.id ?? ''} • ${selectedActivity?.timestamp ?? ''}`}
      >
        {selectedActivity && (
          <div className="space-y-3 text-sm text-slate-300">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="text-xs text-slate-400">Actor / Terminal</p>
                <p className="font-semibold text-white">{selectedActivity.actor}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Source IP</p>
                <p className="font-mono text-cyan-300">{selectedActivity.ipAddress}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Target Asset</p>
                <p className="text-white">{selectedActivity.resource}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Enforcement Status</p>
                <p className="font-semibold text-emerald-300">{selectedActivity.status}</p>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
