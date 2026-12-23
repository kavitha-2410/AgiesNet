import {useLocation} from 'react-router-dom';
import {Bot, ShieldCheck, Sparkles} from 'lucide-react';
import AiChatInterface from '../components/AiChatInterface';
import {PageHeader} from '../components/DashboardCards';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';

export default function AiCopilotPage() {
  const location = useLocation();
  const {user, isSuperAdmin, primaryDomain} = useAuth();
  const state = location.state as {initialPrompt?: string} | null;

  const topics = isSuperAdmin
    ? [
        'High-value SWIFT wire & brute-force logins in Banking',
        'Land deed modification & exam archive probes in Government',
        'Unauthorized VIP patient EHR & bulk report exports in Healthcare',
      ]
    : primaryDomain === 'Government'
      ? [
          'After-hours land deed modification probes (#LR-98214)',
          'Unauthorized Civil Services Exam Set-B mirror requests',
          'Registry privilege escalation & GIS scraper blocks',
        ]
      : primaryDomain === 'Banking'
        ? [
            'High-value offshore SWIFT wire anomalies ($142,000)',
            'Corporate NetBanking brute-force login bursts',
            'Impossible-travel treasury IAM sessions & AML structuring',
          ]
        : [
            'Unauthorized VIP patient EHR reads on Ward-9',
            'Bulk diagnostic PDF & DICOM report download spikes',
            'Dormant clinician API token reuse & off-shift queries',
          ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuperAdmin ? 'AI Copilot' : `${primaryDomain} AI Copilot`}
        subtitle={
          isSuperAdmin
            ? 'Interactive multi-domain threat assistant powered by simulated telemetry'
            : `Interactive security assistant scoped strictly to ${primaryDomain} telemetry`
        }
        icon={Bot}
        iconAccent="from-cyan-500/25 to-violet-600/25 border-cyan-400/35 text-cyan-300"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AiChatInterface initialPrompt={state?.initialPrompt} />
        </div>

        {/* Context Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <div className="glass-card rounded-2xl border border-blue-400/25 p-5">
            <div className="flex items-center gap-2 text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-display text-sm font-bold text-white">Copilot Context</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {isSuperAdmin
                ? 'CyberShield AI Copilot analyzes local mock threat events across Government, Banking, and Healthcare without external API calls.'
                : `CyberShield AI Copilot is restricted to ${primaryDomain} Security mock telemetry. Cross-domain data is blocked for your role.`}
            </p>
            {user && (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] text-slate-400">Active Clearance</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  {ROLES[user.role].label}
                </p>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl border border-indigo-400/25 p-5">
            <h3 className="font-display text-sm font-bold text-white">
              {isSuperAdmin ? 'Example Investigation Topics' : `${primaryDomain} Investigation Topics`}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              {topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  • {topic}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
