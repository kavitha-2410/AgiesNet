import {HeartPulse, Landmark, Moon, ShieldCheck, Sun} from 'lucide-react';
import {CyberShieldLogo} from '../components/CyberIllustrations';
import {useTheme} from '../hooks/useTheme';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  showDomains?: boolean;
  children: React.ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  showDomains = true,
  children,
}: AuthLayoutProps) {
  const {isDark, toggleTheme} = useTheme();
  return (
    <div className="bg-navy-canvas relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
      {/* Top-right Dark / Light Mode toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="theme-toggle-btn fixed right-4 top-4 z-20 inline-flex items-center gap-2 rounded-xl border border-blue-400/25 bg-[#0c1633]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:text-white sm:right-6 sm:top-6"
      >
        {isDark ? (
          <>
            <Sun className="h-4 w-4 text-amber-300" />
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-indigo-500" />
            <span>Dark Mode</span>
          </>
        )}
      </button>

      {/* Ambient glowing cyber network waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-600/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-violet-600/20 blur-[110px]"
      />
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Left Hero Brand Column matching reference images 1 & 2 */}
        <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-2xl" />
            <CyberShieldLogo className="relative h-28 w-28 glow-shield-pulse" />
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-md text-base leading-relaxed text-slate-300">{subtitle}</p>

          {showDomains && (
            <div className="mt-8 w-full max-w-sm space-y-3">
              <div className="flex items-center gap-3.5 rounded-xl border border-cyan-400/25 bg-[#0a1636]/75 px-4 py-3 backdrop-blur-md">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                  <Landmark className="h-4.5 w-4.5" />
                </div>
                <span className="text-sm font-medium text-slate-100">Government Security</span>
              </div>
              <div className="flex items-center gap-3.5 rounded-xl border border-indigo-400/25 bg-[#0a1636]/75 px-4 py-3 backdrop-blur-md">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <span className="text-sm font-medium text-slate-100">Banking Protection</span>
              </div>
              <div className="flex items-center gap-3.5 rounded-xl border border-emerald-400/25 bg-[#0a1636]/75 px-4 py-3 backdrop-blur-md">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <HeartPulse className="h-4.5 w-4.5" />
                </div>
                <span className="text-sm font-medium text-slate-100">Healthcare Safety</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Glassmorphism Form Card */}
        <div className="lg:col-span-6">
          <div className="glass-card mx-auto w-full max-w-md rounded-3xl border border-blue-400/30 p-6 shadow-2xl shadow-blue-950/80 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
