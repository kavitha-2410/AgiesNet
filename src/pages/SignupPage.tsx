import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, User} from 'lucide-react';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import {useToast} from '../hooks/useToast';
import AuthLayout from '../layouts/AuthLayout';
import type {MfaChallengeResponse, UserRole} from '../types/cyber';

export default function SignupPage() {
  const {startSignupMfa, verifyMfaOtp, resendMfaOtp} = useAuth();
  const {showToast} = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('super_admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [mfaChallenge, setMfaChallenge] = useState<MfaChallengeResponse | null>(null);
  const [otpInput, setOtpInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const challenge = await startSignupMfa({name: fullName, email, password, role});
      setMfaChallenge(challenge);
      setOtpInput('');
      showToast(
        'Account Created — Verify MFA',
        `Enter the 6-digit OTP to activate your ${ROLES[role].label} session.`,
        'info',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setError(null);
    setSubmitting(true);
    try {
      const authedUser = await verifyMfaOtp({
        challengeId: mfaChallenge.challengeId,
        otp: otpInput.trim(),
      });
      showToast(
        'Registration Complete',
        `Welcome ${authedUser.name}! Redirecting to ${ROLES[authedUser.role].label}.`,
        'success',
      );
      navigate(ROLES[authedUser.role].defaultRoute);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Join CyberShield AI"
      subtitle="Be a part of a Smart & Secure Future across Government, Banking & Healthcare."
      showDomains={false}
    >
      {!mfaChallenge ? (
        <>
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-white">Create Account</h2>
            <p className="mt-1 text-sm text-slate-400">
              Provision role-based access with mandatory MFA
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-role" className="mb-1.5 block text-xs font-medium text-slate-300">
                Assigned Security Role
              </label>
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                {Object.values(ROLES).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password"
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

            <div>
              <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-medium text-slate-300">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full rounded-xl border border-blue-400/25 bg-[#08122b] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-cyber w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Sign Up & Verify MFA'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-cyan-400 hover:text-cyan-300">
              Login
            </Link>
          </p>
        </>
      ) : (
        <div className="animate-page-enter">
          <button
            type="button"
            onClick={() => setMfaChallenge(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>

          <div className="mt-4 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
              <KeyRound className="h-7 w-7" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-white">Activate MFA</h2>
            <p className="mt-1 text-xs text-slate-300">
              Enter the 6-digit OTP issued for {mfaChallenge.maskedEmail}
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              Simulated OTP Code (Demo)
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

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full rounded-xl border border-cyan-400/35 bg-[#08122b] py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  const res = await resendMfaOtp(mfaChallenge.challengeId);
                  setMfaChallenge((prev) =>
                    prev ? {...prev, demoOtpPreview: res.demoOtpPreview} : null,
                  );
                }}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Resend OTP
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || otpInput.length !== 6}
              className="btn-primary-cyber w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Verify OTP & Activate Account'}
            </button>
          </form>
        </div>
      )}
    </AuthLayout>
  );
}
