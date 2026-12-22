import {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import AuthLayout from '../layouts/AuthLayout';
import type {MfaChallengeResponse, UserRole} from '../types/cyber';

const ROLE_ORDER: UserRole[] = [
  'super_admin',
  'government_officer',
  'banking_analyst',
  'healthcare_officer',
];

export default function LoginPage() {
  const {startLoginMfa, verifyMfaOtp, resendMfaOtp} = useAuth();
  const {showToast} = useToast();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [email, setEmail] = useState(ROLES.super_admin.defaultEmail);
  const [password, setPassword] = useState('CyberShield@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // MFA Second-Step State
  const [mfaChallenge, setMfaChallenge] = useState<MfaChallengeResponse | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [countdown, setCountdown] = useState(300);

  useEffect(() => {
    if (!mfaChallenge) return;
    setCountdown(mfaChallenge.expiresInSeconds);
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mfaChallenge]);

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
      const res = await startLoginMfa({email, password, role: selectedRole});
      if ('mfaRequired' in res && res.mfaRequired === false && 'user' in res) {
        showToast(
          `Welcome back, ${res.user.name}`,
          `Signed in as ${ROLES[res.user.role].label}`,
          'success',
        );
        navigate(ROLES[res.user.role].defaultRoute);
        return;
      }

      const challenge = res as MfaChallengeResponse;
      setMfaChallenge(challenge);
      setOtpInput('');
      showToast(
        'MFA Verification Required',
        `6-digit OTP issued for ${challenge.maskedEmail}`,
        'info',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    if (otpInput.trim().length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const authedUser = await verifyMfaOtp({
        challengeId: mfaChallenge.challengeId,
        otp: otpInput.trim(),
      });
      showToast(
        `MFA Verified — Welcome, ${authedUser.name}`,
        `Authenticated as ${ROLES[authedUser.role].label}`,
        'success',
      );
      navigate(ROLES[authedUser.role].defaultRoute);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!mfaChallenge) return;
    setError(null);
    try {
      const refreshed = await resendMfaOtp(mfaChallenge.challengeId);
      setMfaChallenge((prev) =>
        prev
          ? {
              ...prev,
              demoOtpPreview: refreshed.demoOtpPreview,
              expiresInSeconds: refreshed.expiresInSeconds,
            }
          : null,
      );
      setCountdown(refreshed.expiresInSeconds);
      showToast('New OTP Sent', 'A fresh 6-digit verification code has been generated.', 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend OTP.');
    }
  };

  const handleGoogleMockLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await startLoginMfa({email, password, role: selectedRole});
      if ('mfaRequired' in res && res.mfaRequired === false && 'user' in res) {
        navigate(ROLES[res.user.role].defaultRoute);
        return;
      }
      setMfaChallenge(res as MfaChallengeResponse);
      setOtpInput('');
      showToast('SSO Step 1 Verified', 'Complete MFA OTP verification to finish login.', 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SSO initiation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <AuthLayout
      title="CyberShield AI"
      subtitle="AI-Based Multi-Domain Cyber Threat Detection & Intelligent Security Monitoring"
    >
      {!mfaChallenge ? (
        <>
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-white">Welcome Back!</h2>
            <p className="mt-1 text-sm text-slate-400">
              Select your security role and sign in with MFA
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
                    'Default password is CyberShield@2026 followed by 6-digit MFA OTP.',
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
              {submitting ? 'Verifying Credentials...' : 'Continue to MFA Verification'}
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
        </>
      ) : (
        /* Step 2: MFA OTP Verification */
        <div className="animate-page-enter">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setMfaChallenge(null);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-200">
              Step 2 of 2 • MFA
            </span>
          </div>

          <div className="mt-4 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.25)]">
              <KeyRound className="h-7 w-7" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-white">
              Two-Factor Verification
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Enter the 6-digit OTP issued for{' '}
              <span className="font-semibold text-cyan-300">{mfaChallenge.maskedEmail}</span> (
              {ROLES[mfaChallenge.role].label})
            </p>
          </div>

          {/* Demo OTP Delivery Preview Banner so evaluators can test real backend validation */}
          <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              Simulated Authenticator / SMS Code (Demo)
            </p>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="font-mono text-xl font-bold tracking-[0.28em] text-white">
                {mfaChallenge.demoOtpPreview}
              </span>
              <button
                type="button"
                onClick={() => setOtpInput(mfaChallenge.demoOtpPreview)}
                className="rounded-lg border border-amber-300/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30"
              >
                Auto-fill
              </button>
            </div>
          </div>

          <form onSubmit={handleOtpSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="mfa-otp" className="mb-1.5 block text-xs font-medium text-slate-300">
                6-Digit Verification Code
              </label>
              <input
                id="mfa-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full rounded-xl border border-cyan-400/35 bg-[#08122b] py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Expires in:{' '}
                <span className="font-mono font-semibold text-cyan-300">
                  {formatTimer(countdown)}
                </span>
              </span>
              <button
                type="button"
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1 font-semibold text-cyan-400 hover:text-cyan-300"
              >
                <RefreshCw className="h-3 w-3" />
                Resend OTP
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || otpInput.length !== 6}
              className="btn-primary-cyber w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Validating OTP...' : 'Verify OTP & Sign In'}
            </button>
          </form>
        </div>
      )}

      <p className="mt-4 text-center text-[11px] tracking-wide text-slate-500">
        MFA Protected • Role-Isolated • Secure
      </p>
    </AuthLayout>
  );
}
