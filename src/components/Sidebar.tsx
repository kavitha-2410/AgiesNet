import {useState} from 'react';
import {NavLink, useNavigate} from 'react-router-dom';
import {
  Activity,
  BellRing,
  Bot,
  ChevronDown,
  ClipboardList,
  FileBarChart2,
  Flame,
  HeartPulse,
  Landmark,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import type {SecurityDomain} from '../types/cyber';
import {CyberShieldLogo} from './CyberIllustrations';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  newAlertsCount: number;
}

export default function Sidebar({mobileOpen, onCloseMobile, newAlertsCount}: SidebarProps) {
  const {user, isSuperAdmin, allowedDomains, logout, canAccessMainDashboard} = useAuth();
  const navigate = useNavigate();
  const [domainsExpanded, setDomainsExpanded] = useState(true);

  if (!user) return null;

  const roleDef = ROLES[user.role];

  const handleLogout = async () => {
    await logout();
    onCloseMobile();
    navigate('/login');
  };

  const allDomainLinks: Array<{
    domain: SecurityDomain;
    label: string;
    to: string;
    icon: typeof Landmark;
  }> = [
    {domain: 'Government', label: 'Government Security', to: '/domains/government', icon: Landmark},
    {domain: 'Banking', label: 'Banking Security', to: '/domains/banking', icon: Wallet},
    {domain: 'Healthcare', label: 'Healthcare Security', to: '/domains/healthcare', icon: HeartPulse},
  ];

  // Strict domain isolation: only render domains the user's role is authorized to access
  const visibleDomainLinks = allDomainLinks.filter((item) => allowedDomains.includes(item.domain));

  const navLinkClass = ({isActive}: {isActive: boolean}) =>
    `group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-blue-600/85 via-indigo-600/80 to-violet-600/75 text-white shadow-lg shadow-blue-900/50 border border-blue-400/35'
        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col border-r hairline-divider bg-[#060d20]/95 backdrop-blur-xl">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b hairline-divider px-5">
        <button
          type="button"
          onClick={() => {
            navigate(roleDef.defaultRoute);
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <CyberShieldLogo className="h-8 w-8 glow-shield-pulse" />
          <div>
            <span className="font-display text-base font-bold tracking-tight text-white">
              CyberShield <span className="text-cyan-400">AI</span>
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role & Scope Indicator */}
      <div className="px-4 pt-4 pb-2">
        <div className="rounded-xl border border-blue-400/20 bg-blue-950/35 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
            Active Role
          </p>
          <p className="truncate text-xs font-semibold text-white">{roleDef.label}</p>
          <p className="mt-0.5 truncate text-[10px] text-slate-400">
            Scope: {isSuperAdmin ? 'All 3 Domains' : `${allowedDomains[0]} Only`}
          </p>
        </div>
      </div>

      {/* Navigation links */}
      <nav aria-label="Dashboard Navigation" className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-3">
        {canAccessMainDashboard() && (
          <NavLink to="/dashboard" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-3">
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span>Dashboard</span>
            </span>
          </NavLink>
        )}

        {/* Super Admin sees collapsible Domains group; Domain Officers see only their single domain link */}
        {isSuperAdmin ? (
          <div>
            <button
              type="button"
              onClick={() => setDomainsExpanded((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>Domains</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform ${
                  domainsExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            {domainsExpanded && (
              <div className="mt-1 space-y-1 pl-3">
                {visibleDomainLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.domain}
                      to={item.to}
                      onClick={onCloseMobile}
                      className={({isActive}) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                          isActive
                            ? 'border border-blue-400/40 bg-blue-600/30 text-white'
                            : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          visibleDomainLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.domain} to={item.to} onClick={onCloseMobile} className={navLinkClass}>
                <span className="flex items-center gap-3 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
              </NavLink>
            );
          })
        )}

        <NavLink to="/copilot" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <Bot className="h-4 w-4 shrink-0" />
            <span>AI Copilot</span>
          </span>
          <span className="rounded-md bg-gradient-to-r from-violet-500 to-fuchsia-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
            New
          </span>
        </NavLink>

        <NavLink to="/monitoring" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <Activity className="h-4 w-4 shrink-0" />
            <span>Live Monitoring</span>
          </span>
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        </NavLink>

        <NavLink to="/alerts" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <BellRing className="h-4 w-4 shrink-0" />
            <span>Alerts</span>
          </span>
          {newAlertsCount > 0 && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {newAlertsCount}
            </span>
          )}
        </NavLink>

        <NavLink to="/honeypots" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <Flame className="h-4 w-4 shrink-0 text-amber-400" />
            <span>AI Honeypot</span>
          </span>
        </NavLink>

        <NavLink to="/audit-trail" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <ClipboardList className="h-4 w-4 shrink-0" />
            <span>Audit Trail</span>
          </span>
        </NavLink>

        <NavLink to="/reports" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <FileBarChart2 className="h-4 w-4 shrink-0" />
            <span>Reports &amp; Analytics</span>
          </span>
        </NavLink>

        <NavLink to="/settings" onClick={onCloseMobile} className={navLinkClass}>
          <span className="flex items-center gap-3">
            <Settings className="h-4 w-4 shrink-0" />
            <span>Settings</span>
          </span>
        </NavLink>
      </nav>

      {/* Footer Logout */}
      <div className="border-t hairline-divider p-3.5">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-200 transition-colors hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
