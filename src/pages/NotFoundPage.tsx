import {useNavigate} from 'react-router-dom';
import {ArrowLeft, Home} from 'lucide-react';
import {NotFoundRobotIllustration} from '../components/CyberIllustrations';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';

export default function NotFoundPage() {
  const {user} = useAuth();
  const navigate = useNavigate();

  const homeTarget = user ? ROLES[user.role].defaultRoute : '/login';

  return (
    <div className="bg-navy-canvas cyber-grid-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="glass-card mx-auto flex max-w-2xl flex-col items-center gap-8 rounded-3xl border border-blue-400/30 p-8 text-center sm:flex-row sm:p-10 sm:text-left">
        <div className="flex-1">
          <p className="font-display text-6xl font-extrabold tracking-tight text-gradient-cyber sm:text-7xl">
            404
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            The page you are looking for might have been moved, deleted, or does not exist inside
            CyberShield AI.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
            <button
              type="button"
              onClick={() => navigate(homeTarget)}
              className="btn-cyan-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Home className="h-4 w-4" />
              Go Back Home
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous Page
            </button>
          </div>
        </div>

        <div className="shrink-0">
          <NotFoundRobotIllustration />
        </div>
      </div>
    </div>
  );
}
