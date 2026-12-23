import {useNavigate} from 'react-router-dom';
import {ArrowLeft, LogIn, ShieldAlert} from 'lucide-react';
import {AccessDeniedIllustration} from '../components/CyberIllustrations';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';

export default function AccessDeniedPage() {
  const {user} = useAuth();
  const navigate = useNavigate();

  const homeTarget = user ? ROLES[user.role].defaultRoute : '/login';

  return (
    <div className="bg-navy-canvas relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-96 w-96 rounded-full bg-rose-600/15 blur-[110px]"
      />
      <div className="glass-card relative z-10 mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-rose-500/35 p-8 text-center shadow-2xl shadow-rose-950/50 sm:p-10">
        <AccessDeniedIllustration />

        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Access Denied
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          You don&apos;t have permission to access this security domain or administrative module.
        </p>

        {user && (
          <div className="mt-5 w-full rounded-xl border border-rose-500/25 bg-rose-950/25 px-4 py-3 text-xs text-rose-200">
            <div className="flex items-center justify-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <span>Signed in as: {ROLES[user.role].label}</span>
            </div>
            <p className="mt-1 text-rose-200/80">
              Authorized scope: {ROLES[user.role].allowedDomains.join(', ')} Security
            </p>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(homeTarget)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-900/50 transition-all hover:brightness-110"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            <LogIn className="h-4 w-4" />
            Switch Role
          </button>
        </div>
      </div>
    </div>
  );
}
