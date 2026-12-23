import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  AlertTriangle,
  FileHeart,
  HeartPulse,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import {SeverityBadge} from '../components/AlertBadges';
import {GradientBarChart} from '../components/Charts';
import {PageHeader, StatCard} from '../components/DashboardCards';
import Dropdown from '../components/Dropdown';
import DataTable, {type TableColumn} from '../components/Tables';
import {
  HEALTHCARE_ACTIVITIES,
  HEALTHCARE_ALERTS,
  HEALTHCARE_TREND_DATA,
} from '../data/healthcareData';
import type {DomainActivityRecord} from '../types/cyber';

export default function HealthcareSecurityPage() {
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [filterMode, setFilterMode] = useState<'all' | 'unauthorized' | 'bulk'>('all');

  const healthAlerts = HEALTHCARE_ALERTS;

  const filteredActivities = useMemo(() => {
    if (filterMode === 'unauthorized') {
      return HEALTHCARE_ACTIVITIES.filter((a) => a.action.toLowerCase().includes('unauthorized'));
    }
    if (filterMode === 'bulk') {
      return HEALTHCARE_ACTIVITIES.filter((a) => a.action.toLowerCase().includes('bulk'));
    }
    return HEALTHCARE_ACTIVITIES;
  }, [filterMode]);

  const columns: TableColumn<DomainActivityRecord>[] = [
    {
      key: 'actor',
      header: 'Clinician / Endpoint',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.actor}</p>
          <p className="font-mono text-xs text-slate-400">{row.ipAddress}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Patient Record Event',
      render: (row) => (
        <div>
          <p className="text-slate-200">{row.action}</p>
          <p className="text-xs text-emerald-300">{row.resource}</p>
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
      header: 'Containment',
      render: (row) => (
        <span className="rounded-lg border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200">
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Healthcare Security"
        subtitle="Patient Records & Medical Report Protection"
        icon={HeartPulse}
        iconAccent="from-emerald-500/25 to-teal-600/25 border-emerald-400/35 text-emerald-300"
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

      {/* 3 KPI Cards matching reference image 6 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Total Medical Records"
          value="8,920"
          delta="+6%"
          trend="up"
          subtitle="HIPAA-encrypted EHR files"
          icon={FileHeart}
          accent="emerald"
        />
        <StatCard
          title="Suspicious Access"
          value="37"
          delta="+14%"
          trend="up"
          subtitle="Bulk exports & off-shift reads"
          icon={UserX}
          accent="amber"
        />
        <StatCard
          title="Risk Score"
          value="75 /100"
          badgeText="High"
          subtitle="Ward-9 anomaly containment"
          icon={ShieldAlert}
          accent="red"
        />
      </div>

      {/* Middle Row: Patient Records Access Trend + Recent Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl border border-emerald-400/25 p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-white">
              Patient Records Access Trend
            </h2>
            <p className="text-xs text-slate-400">
              EHR &amp; medical report access volume ({dateRange})
            </p>
          </div>
          <GradientBarChart data={HEALTHCARE_TREND_DATA[dateRange]} />
        </div>

        <div className="glass-card flex flex-col rounded-2xl border border-blue-400/25 p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Alerts</h2>
            <Link to="/alerts" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {healthAlerts.map((alert) => (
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

      {/* Bottom: Unauthorized Patient Record Access, Bulk Medical Report Downloads, Suspicious User Activity */}
      <div className="glass-card rounded-2xl border border-emerald-400/25 p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Unauthorized Access, Bulk Medical Report Downloads &amp; User Activity
            </h2>
            <p className="text-xs text-slate-400">
              Protected Health Information (PHI) access auditing
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                {id: 'all', label: 'All Activity'},
                {id: 'unauthorized', label: 'Unauthorized Access'},
                {id: 'bulk', label: 'Bulk Downloads'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filterMode === tab.id
                    ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/45'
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
