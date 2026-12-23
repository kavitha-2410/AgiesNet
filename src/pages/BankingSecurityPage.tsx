import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  CreditCard,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import {SeverityBadge} from '../components/AlertBadges';
import {DualLineTrendChart} from '../components/Charts';
import {PageHeader, StatCard} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import DataTable, {type TableColumn} from '../components/Tables';
import {
  BANKING_ACTIVITIES,
  BANKING_ALERTS,
  BANKING_TREND_DATA,
} from '../data/bankingData';
import type {DomainActivityRecord} from '../types/cyber';

export default function BankingSecurityPage() {
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [activityFilter, setActivityFilter] = useState<'all' | 'wire' | 'auth'>('all');

  const bankingAlerts = BANKING_ALERTS;

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'wire') {
      return BANKING_ACTIVITIES.filter(
        (a) => a.action.toLowerCase().includes('wire') || a.action.toLowerCase().includes('transfer'),
      );
    }
    if (activityFilter === 'auth') {
      return BANKING_ACTIVITIES.filter((a) => a.action.toLowerCase().includes('login'));
    }
    return BANKING_ACTIVITIES;
  }, [activityFilter]);

  const columns: TableColumn<DomainActivityRecord>[] = [
    {
      key: 'actor',
      header: 'Account / Origin',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.actor}</p>
          <p className="font-mono text-xs text-slate-400">{row.ipAddress}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Suspicious Banking Activity',
      render: (row) => (
        <div>
          <p className="text-slate-200">{row.action}</p>
          <p className="text-xs text-indigo-300">{row.resource}</p>
        </div>
      ),
    },
    {
      key: 'risk',
      header: 'Severity',
      render: (row) => <SeverityBadge severity={row.riskLevel} />,
    },
    {
      key: 'status',
      header: 'Action Taken',
      render: (row) => (
        <span className="rounded-lg border border-indigo-400/25 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200">
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Banking Security"
        subtitle="Transaction & Account Security Monitoring"
        icon={Landmark}
        iconAccent="from-indigo-500/25 to-violet-600/25 border-indigo-400/35 text-indigo-300"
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

      {/* 3 KPI Cards matching reference image 5 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Total Transactions"
          value="18,750"
          delta="+8%"
          trend="up"
          subtitle="Verified across payment rails"
          icon={CreditCard}
          accent="blue"
        />
        <StatCard
          title="Suspicious Transactions"
          value="73"
          delta="+20%"
          trend="up"
          subtitle="High-value & velocity anomalies"
          icon={AlertOctagon}
          accent="amber"
        />
        <StatCard
          title="Risk Score"
          value="68 /100"
          badgeText="High"
          subtitle="Active brute-force mitigation"
          icon={ShieldAlert}
          accent="red"
        />
      </div>

      {/* Middle Row: Transaction Trend + Recent Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl border border-indigo-400/25 p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-white">Transaction Trend</h2>
            <p className="text-xs text-slate-400">
              Normal vs suspicious transaction velocity ({dateRange})
            </p>
          </div>
          <DualLineTrendChart
            data={BANKING_TREND_DATA[dateRange]}
            primaryName="Normal"
            secondaryName="Suspicious"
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
            {bankingAlerts.slice(0, 3).map((alert) => (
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

      {/* Bottom: High-Value Transaction Alerts, Failed Login Attempts & Unusual Banking Activity */}
      <div className="glass-card rounded-2xl border border-indigo-400/25 p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              High-Value Transactions, Failed Logins &amp; Unusual Activity
            </h2>
            <p className="text-xs text-slate-400">
              Automated AML &amp; credential-stuffing telemetry stream
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                {id: 'all', label: 'All Activity'},
                {id: 'wire', label: 'High-Value Transfers'},
                {id: 'auth', label: 'Failed Logins'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivityFilter(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activityFilter === tab.id
                    ? 'bg-indigo-500/30 text-indigo-100 border border-indigo-400/50'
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
        />
      </div>
    </div>
  );
}
