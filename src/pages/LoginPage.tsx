import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {Eye, EyeOff, Lock, Mail, ShieldCheck} from 'lucide-react';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import AuthLayout from '../layouts/AuthLayout';
import type {UserRole} from '../types/cyber';

const ROLE_ORDER: UserRole[] = [
  'super_admin',
  'government_officer',
  'banking_analyst',
  'healthcare_officer',
];

export default function LoginPage() {
  const {login} = useAuth();
  const {showToast} = useToast();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [email, setEmail] = useState(ROLES.super_admin.defaultEmail);
  const [password, setPassword] = useState('CyberShield@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(ROLES[role].defaultEmail);
    setError(null);
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const authedUser = await login({email, password, role: selectedRole});
      showToast(
        `Welcome back, ${authedUser.name}`,
        `Signed in as ${ROLES[authedUser.role].label}`,
        'success',
      );
      navigate(ROLES[authedUser.role].defaultRoute);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleMockLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const authedUser = await login({email, password, role: selectedRole});
      showToast(
        `Welcome back, ${authedUser.name}`,
        `Signed in as ${ROLES[authedUser.role].label}`,
        'success',
      );
      navigate(ROLES[authedUser.role].defaultRoute);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SSO sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="CyberShield AI"
      subtitle="AI-Based Multi-Domain Cyber Threat Detection & Intelligent Security Monitoring"
    >
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-white">Welcome Back!</h2>
        <p className="mt-1 text-sm text-slate-400">
          Select your security role and sign in to your dashboard
        </p>
      </div>

          {/* Four Selectable Roles */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Select Access Role
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ROLE_ORDER.map((roleKey) => {
                const role = ROLES[roleKey];
                const active = selectedRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => handleRoleSelect(roleKey)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all ${
                      active
                        ? 'border-cyan-400 bg-gradient-to-r from-blue-600/35 to-indigo-600/35 text-white shadow-[0_0_18px_rgba(56,189,248,0.25)]'
                        : 'border-white/10 bg-[#071026]/80 text-slate-300 hover:border-blue-400/40 hover:text-white'
                    }`}
                  >
                    <ShieldCheck
                      className={`h-4 w-4 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`}
                    />
                    <span className="truncate">{role.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">{ROLES[selectedRole].description}</p>
          </div>

          <form onSubmit={handleCredentialsSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-blue-400/40 bg-[#08122b] text-blue-500 focus:ring-cyan-400"
                />
                Remember Me
              </label>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    'Demo Credentials',
                    'Default password is CyberShield@2026.',
                    'info',
                  )
                }
                className="font-medium text-cyan-400 hover:text-cyan-300"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-cyan-cyber w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleMockLogin}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-blue-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-900">
              G
            </span>
            Login with Google
          </button>

      <p className="mt-5 text-center text-xs text-slate-400">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="font-semibold text-cyan-400 hover:text-cyan-300">
          Create Account
        </Link>
      </p>

      <p className="mt-4 text-center text-[11px] tracking-wide text-slate-500">
        Role-Isolated • Encrypted • Secure
      </p>
    </AuthLayout>
  );
}
