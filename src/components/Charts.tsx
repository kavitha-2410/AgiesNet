import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {useTheme} from '../hooks/useTheme';
import type {TrendPoint} from '../types/cyber';

function useChartTheme() {
  const {isDark} = useTheme();
  return {
    axisColor: isDark ? '#94a3b8' : '#475569',
    gridColor: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.09)',
    legendColor: isDark ? '#cbd5e1' : '#334155',
    tooltipStyle: {
      backgroundColor: isDark ? 'rgba(8, 15, 36, 0.96)' : 'rgba(255, 255, 255, 0.98)',
      border: isDark ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(148, 163, 184, 0.45)',
      borderRadius: '12px',
      color: isDark ? '#f8fafc' : '#0f172a',
      fontSize: '12px',
      boxShadow: isDark ? '0 14px 30px -10px rgba(0,0,0,0.7)' : '0 12px 24px -10px rgba(15,23,42,0.16)',
    },
  };
}

export function AreaTrendChart({
  data,
  stroke = '#38bdf8',
  gradientId = 'cyberAreaGrad',
  height = 240,
  primaryLabel = 'Access Events',
}: {
  data: TrendPoint[];
  stroke?: string;
  gradientId?: string;
  height?: number;
  primaryLabel?: string;
}) {
  const {axisColor, gridColor, tooltipStyle} = useChartTheme();
  return (
    <div style={{width: '100%', height}}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{top: 10, right: 12, left: -18, bottom: 0}}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stroke} stopOpacity={0.45} />
              <stop offset="95%" stopColor={stroke} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="label" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area
            type="monotone"
            dataKey="value"
            name={primaryLabel}
            stroke={stroke}
            strokeWidth={2.5}
            fillOpacity={1}
            fill={`url(#${gradientId})`}
            activeDot={{r: 5, fill: '#fff', stroke}}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DualLineTrendChart({
  data,
  height = 240,
  primaryName = 'Normal',
  secondaryName = 'Suspicious',
}: {
  data: TrendPoint[];
  height?: number;
  primaryName?: string;
  secondaryName?: string;
}) {
  const {axisColor, gridColor, legendColor, tooltipStyle} = useChartTheme();
  return (
    <div style={{width: '100%', height}}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{top: 10, right: 12, left: -18, bottom: 0}}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="label" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{fontSize: '12px', color: legendColor}} />
          <Line
            type="monotone"
            dataKey="value"
            name={primaryName}
            stroke="#38bdf8"
            strokeWidth={2.5}
            dot={{r: 3, fill: '#38bdf8'}}
            activeDot={{r: 5}}
          />
          <Line
            type="monotone"
            dataKey="secondary"
            name={secondaryName}
            stroke="#f43f5e"
            strokeWidth={2.5}
            dot={{r: 3, fill: '#f43f5e'}}
            activeDot={{r: 5}}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GradientBarChart({
  data,
  height = 240,
  barName = 'Patient Record Accesses',
}: {
  data: TrendPoint[];
  height?: number;
  barName?: string;
}) {
  const {axisColor, gridColor, tooltipStyle} = useChartTheme();
  return (
    <div style={{width: '100%', height}}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{top: 10, right: 12, left: -18, bottom: 0}}>
          <defs>
            <linearGradient id="healthBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#0284c7" stopOpacity={0.45} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="label" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'rgba(56,189,248,0.08)'}} />
          <Bar
            dataKey="value"
            name={barName}
            fill="url(#healthBarGrad)"
            radius={[6, 6, 0, 0]}
            maxBarSize={34}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ThreatDonutChart({
  data,
  height = 230,
}: {
  data: Array<{name: string; value: number; color: string}>;
  height?: number;
}) {
  const {tooltipStyle} = useChartTheme();
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="w-full sm:w-1/2" style={{height}}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={4}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(val) => [`${val}%`, 'Share']} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full space-y-2.5 sm:w-1/2">
        {data.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}`}}
                />
                <span className="text-xs font-medium text-slate-200 sm:text-sm">{item.name}</span>
              </div>
              <span className="font-mono text-sm font-bold text-white">{item.value}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{width: `${Math.min(100, item.value)}%`, backgroundColor: item.color}}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DomainComparisonChart({
  data,
  height = 250,
}: {
  data: Array<{domain: string; detected: number; blocked: number; riskScore: number}>;
  height?: number;
}) {
  const {axisColor, gridColor, legendColor, tooltipStyle} = useChartTheme();
  return (
    <div style={{width: '100%', height}}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{top: 10, right: 12, left: -16, bottom: 0}}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="domain" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'rgba(99,102,241,0.08)'}} />
          <Legend wrapperStyle={{fontSize: '12px', color: legendColor}} />
          <Bar dataKey="detected" name="Threats Detected" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={36} />
          <Bar dataKey="blocked" name="Auto-Blocked" fill="#38bdf8" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
