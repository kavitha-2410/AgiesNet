import {useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
  UserCheck,
} from 'lucide-react';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useTheme} from '../hooks/useTheme';
import type {SecurityAlert} from '../types/cyber';
import {SeverityBadge} from './AlertBadges';

interface NavbarProps {
  onOpenMobileMenu: () => void;
  recentAlerts: SecurityAlert[];
}

export default function Navbar({onOpenMobileMenu, recentAlerts}: NavbarProps) {
  const {user, logout} = useAuth();
  const {isDark, toggleTheme} = useTheme();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  if (!user) return null;

  const roleDef = ROLES[user.role];
  const activeNewAlerts = recentAlerts.filter((a) => a.status === 'New');

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b hairline-divider bg-[#070f24]/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/25 bg-[#0c1633] text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white lg:hidden"
          aria-label="Open navigation sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:block">
          <p className="text-xs font-medium text-slate-400">
            AI Threat Engine: <span className="text-emerald-400">● Active &amp; Monitoring</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Global Dark / Light Mode toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="theme-toggle-btn flex h-10 items-center gap-2 rounded-xl border border-blue-400/25 bg-[#0c1633] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-amber-300" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-indigo-500" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Notifications dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Toggle notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/25 bg-[#0c1633] text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
          >
            <Bell className="h-4.5 w-4.5" />
            {activeNewAlerts.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                {activeNewAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-blue-400/30 bg-[#0b142d]/98 shadow-2xl shadow-blue-950/80 backdrop-blur-xl animate-page-enter sm:w-96">
              <div className="flex items-center justify-between border-b hairline-divider px-4 py-3">
                <span className="font-display text-sm font-semibold text-white">
                  Recent Threat Alerts
                </span>
                <Link
                  to="/alerts"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  View All →
                </Link>
              </div>
              <div className="max-h-72 divide-y divide-white/[0.06] overflow-y-auto">
                {recentAlerts.slice(0, 4).map((alert) => (
                  <Link
                    key={alert.id}
                    to="/alerts"
                    onClick={() => setNotifOpen(false)}
                    className="block px-4 py-3 transition-colors hover:bg-blue-500/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{alert.title}</span>
                      <SeverityBadge severity={alert.severity} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {alert.domain} • {alert.timestamp}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-blue-400/25 bg-[#0c1633] py-1.5 pl-2 pr-3 transition-colors hover:border-cyan-400/50"
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${roleDef.badgeColor} text-xs font-bold text-white`}
            >
              {user.avatarInitials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-white">{user.name}</p>
              <p className="text-[10px] leading-tight text-cyan-300">{roleDef.shortLabel}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-blue-400/30 bg-[#0b142d]/98 p-2 shadow-2xl shadow-blue-950/80 backdrop-blur-xl animate-page-enter">
              <div className="mb-1.5 rounded-xl bg-white/[0.04] px-3 py-2.5">
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300">
                  <Shield className="h-3 w-3" /> {roleDef.label}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(roleDef.defaultRoute);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
              >
                <UserCheck className="h-4 w-4 text-cyan-400" />
                My Role Dashboard
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
              >
                <Settings className="h-4 w-4 text-indigo-400" />
                Account Settings
              </button>

              <div className="my-1 border-t hairline-divider" />

              <button
                type="button"
                onClick={async () => {
                  setProfileOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
