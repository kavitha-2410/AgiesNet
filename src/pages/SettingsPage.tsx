import {useEffect, useState} from 'react';
import {
  Bell,
  Cpu,
  KeyRound,
  Lock,
  RefreshCw,
  Save,
  Settings as SettingsIcon,
  Shield,
  User,
} from 'lucide-react';
import {PageHeader} from '../components/DashboardCards';
import {DEFAULT_SETTINGS, ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import {cyberApi} from '../services/api';
import type {UserSettingsState} from '../types/cyber';

type SettingsSection = 'profile' | 'security' | 'notifications' | 'api' | 'system';

export default function SettingsPage() {
  const {user, updateUserProfile} = useAuth();
  const {showToast} = useToast();
  const [section, setSection] = useState<SettingsSection>('profile');

  const [settings, setSettings] = useState<UserSettingsState>(() => ({
    ...DEFAULT_SETTINGS,
    profile: {
      ...DEFAULT_SETTINGS.profile,
      fullName: user?.name ?? DEFAULT_SETTINGS.profile.fullName,
      email: user?.email ?? DEFAULT_SETTINGS.profile.email,
      department: user?.department ?? DEFAULT_SETTINGS.profile.department,
    },
  }));

  useEffect(() => {
    cyberApi
      .getSettings()
      .then(({settings: saved}) => setSettings(saved))
      .catch(() => undefined);
  }, []);

  const persistSection = async (nextSettings: UserSettingsState, sectionName: string) => {
    try {
      await cyberApi.saveSettings(nextSettings, sectionName);
    } catch {
      // Local state still updated cleanly
    }
  };

  const [passwordForm, setPasswordForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [showApiKey, setShowApiKey] = useState(false);

  const navItems: Array<{id: SettingsSection; label: string; icon: typeof User}> = [
    {id: 'profile', label: 'Profile', icon: User},
    {id: 'security', label: 'Security', icon: Lock},
    {id: 'notifications', label: 'Notifications', icon: Bell},
    {id: 'api', label: 'API Settings', icon: KeyRound},
    {id: 'system', label: 'System', icon: Cpu},
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: settings.profile.fullName,
      email: settings.profile.email,
      department: settings.profile.department,
    });
    await persistSection(settings, 'profile');
    showToast('Profile Updated', 'Your CyberShield AI profile changes have been saved.', 'success');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.next && passwordForm.next !== passwordForm.confirm) {
      showToast('Validation Error', 'New password and confirmation do not match.', 'warning');
      return;
    }
    setPasswordForm({current: '', next: '', confirm: ''});
    await persistSection(settings, 'security');
    showToast('Security Settings Saved', 'Authentication & MFA preferences updated.', 'success');
  };

  const handleRegenerateKey = () => {
    const newKey = `cs_live_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 10)}`;
    setSettings((prev) => ({
      ...prev,
      api: {...prev.api, apiKey: newKey},
    }));
    showToast('API Key Rotated', 'Generated a new simulated telemetry API token.', 'info');
  };

  const renderToggle = (
    checked: boolean,
    onChange: () => void,
    label: string,
    description: string,
  ) => (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#08122b]/80 px-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-cyan-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, security policies, notifications, API keys, and AI engine preferences"
        icon={SettingsIcon}
        iconAccent="from-blue-500/25 to-cyan-500/25 border-blue-400/35 text-cyan-300"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Settings Menu matching reference image 9 */}
        <div className="glass-card h-fit rounded-2xl border border-blue-400/25 p-3 lg:col-span-3">
          <nav aria-label="Settings Sections" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-blue-600/80 to-indigo-600/80 text-white shadow'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Card */}
        <div className="glass-card rounded-2xl border border-blue-400/25 p-6 lg:col-span-9">
          {section === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Profile Settings</h2>
                <p className="text-xs text-slate-400">
                  Update your operator identity and departmental contact details
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#08122b]/80 p-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 font-display text-xl font-bold text-white shadow-lg">
                  {user?.avatarInitials ?? 'CS'}
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    {settings.profile.fullName}
                  </p>
                  <p className="text-xs text-cyan-300">{settings.profile.email}</p>
                  {user && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-blue-400/30 bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-200">
                      <Shield className="h-3 w-3" /> {ROLES[user.role].label}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={settings.profile.fullName}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        profile: {...prev.profile, fullName: e.target.value},
                      }))
                    }
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.profile.email}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        profile: {...prev.profile, email: e.target.value},
                      }))
                    }
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Department
                  </label>
                  <input
                    type="text"
                    value={settings.profile.department}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        profile: {...prev.profile, department: e.target.value},
                      }))
                    }
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Timezone
                  </label>
                  <input
                    type="text"
                    value={settings.profile.timezone}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        profile: {...prev.profile, timezone: e.target.value},
                      }))
                    }
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  Update Profile
                </button>
              </div>
            </form>
          )}

          {section === 'security' && (
            <form onSubmit={handleSavePassword} className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Security Settings</h2>
                <p className="text-xs text-slate-400">
                  Manage password credentials, multi-factor verification &amp; session timeouts
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.current}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({...prev, current: e.target.value}))
                    }
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.next}
                    onChange={(e) => setPasswordForm((prev) => ({...prev, next: e.target.value}))}
                    placeholder="New password"
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirm}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({...prev, confirm: e.target.value}))
                    }
                    placeholder="Confirm password"
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {renderToggle(
                  settings.security.twoFactorEnabled,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      security: {...p.security, twoFactorEnabled: !p.security.twoFactorEnabled},
                    })),
                  'Hardware / Authenticator 2FA',
                  'Require time-based OTP on every privileged domain login.',
                )}
                {renderToggle(
                  settings.security.ipAllowlistEnabled,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      security: {
                        ...p.security,
                        ipAllowlistEnabled: !p.security.ipAllowlistEnabled,
                      },
                    })),
                  'SOC VPN IP Allowlist',
                  'Restrict dashboard access to verified organizational subnets.',
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  Save Security Policy
                </button>
              </div>
            </form>
          )}

          {section === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Notification Settings</h2>
                <p className="text-xs text-slate-400">
                  Choose which real-time threat alerts trigger immediate notifications
                </p>
              </div>

              <div className="space-y-3">
                {renderToggle(
                  settings.notifications.criticalAlerts,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        criticalAlerts: !p.notifications.criticalAlerts,
                      },
                    })),
                  'Critical Threat Alerts',
                  'Immediate popup and priority chime for Risk Score >= 80 events.',
                )}
                {renderToggle(
                  settings.notifications.domainWarnings,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        domainWarnings: !p.notifications.domainWarnings,
                      },
                    })),
                  'Domain Anomaly Warnings',
                  'Notify on Government, Banking, and Healthcare threshold spikes.',
                )}
                {renderToggle(
                  settings.notifications.bulkDownloadAlerts,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        bulkDownloadAlerts: !p.notifications.bulkDownloadAlerts,
                      },
                    })),
                  'Bulk Data Export Alerts',
                  'Trigger alert when large patient or land record batches are exported.',
                )}
                {renderToggle(
                  settings.notifications.dailyDigestEmail,
                  () =>
                    setSettings((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        dailyDigestEmail: !p.notifications.dailyDigestEmail,
                      },
                    })),
                  'Daily Executive Digest Email',
                  'Send automated morning security posture summary.',
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await persistSection(settings, 'notifications');
                    showToast('Notifications Saved', 'Alert delivery channels updated.', 'success');
                  }}
                  className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  Save Preferences
                </button>
              </div>
            </div>
          )}

          {section === 'api' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">API Settings</h2>
                <p className="text-xs text-slate-400">
                  Manage simulated SOC telemetry keys and webhook endpoints
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Telemetry Ingestion API Key
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      readOnly
                      value={settings.api.apiKey}
                      className="flex-1 rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 font-mono text-sm text-cyan-300 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      {showApiKey ? 'Hide' : 'Reveal'}
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerateKey}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Rotate
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Alert Webhook Endpoint
                  </label>
                  <input
                    type="url"
                    value={settings.api.webhookUrl}
                    onChange={(e) =>
                      setSettings((p) => ({...p, api: {...p.api, webhookUrl: e.target.value}}))
                    }
                    className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-4 py-2.5 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await persistSection(settings, 'api');
                    showToast('API Config Saved', 'Webhook and rate limits updated.', 'success');
                  }}
                  className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  Save API Settings
                </button>
              </div>
            </div>
          )}

          {section === 'system' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">System Settings</h2>
                <p className="text-xs text-slate-400">
                  Tune AI anomaly detection thresholds and automated containment behavior
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#08122b]/80 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      AI Anomaly Detection Sensitivity
                    </p>
                    <p className="text-xs text-slate-400">
                      Higher values flag subtle behavioral deviations earlier
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {settings.system.aiSensitivity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={98}
                  value={settings.system.aiSensitivity}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      system: {...p.system, aiSensitivity: Number(e.target.value)},
                    }))
                  }
                  className="mt-4 w-full accent-cyan-400"
                />
              </div>

              {renderToggle(
                settings.system.autoQuarantine,
                () =>
                  setSettings((p) => ({
                    ...p,
                    system: {...p.system, autoQuarantine: !p.system.autoQuarantine},
                  })),
                'Automatic Threat Quarantine',
                'Automatically suspend sessions exceeding Risk Score 85/100.',
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await persistSection(settings, 'system');
                    showToast('System Settings Saved', 'AI detection engine thresholds updated.', 'success');
                  }}
                  className="btn-primary-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  Save System Config
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
