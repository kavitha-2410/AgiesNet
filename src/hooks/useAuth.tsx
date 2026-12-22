import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {ROLES} from '../data/mockData';
import {cyberApi, getStoredToken, setStoredToken} from '../services/api';
import type {
  AuthUser,
  MfaChallengeResponse,
  SecurityDomain,
  UserRole,
} from '../types/cyber';

const STORAGE_KEY = 'cybershield_auth_user';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  allowedDomains: SecurityDomain[];
  primaryDomain: SecurityDomain | null;
  startLoginMfa: (params: {
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<MfaChallengeResponse | {mfaRequired: false; user: AuthUser}>;
  verifyMfaOtp: (params: {challengeId: string; otp: string}) => Promise<AuthUser>;
  resendMfaOtp: (challengeId: string) => Promise<{
    challengeId: string;
    maskedEmail: string;
    expiresInSeconds: number;
    demoOtpPreview: string;
    message: string;
  }>;
  startSignupMfa: (params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<MfaChallengeResponse>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<Pick<AuthUser, 'name' | 'email' | 'department'>>) => void;
  canAccessDomain: (domain: SecurityDomain) => boolean;
  canAccessMainDashboard: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'CS';
}

function loadStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.role && ROLES[parsed.role]) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<AuthUser | null>(() => loadStoredUser());

  const persistUser = useCallback((next: AuthUser | null) => {
    setUser(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Sync active token with backend on mount
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      if (user) persistUser(null);
      return;
    }
    cyberApi
      .getMe()
      .then(({user: freshUser}) => {
        persistUser(freshUser);
      })
      .catch(() => {
        setStoredToken(null);
        persistUser(null);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startLoginMfa = useCallback(
    async (params: {email: string; password: string; role: UserRole}) => {
      const res = await cyberApi.loginStep1(params);
      if ('mfaRequired' in res && res.mfaRequired === false && 'token' in res) {
        setStoredToken(res.token);
        persistUser(res.user);
        return {mfaRequired: false as const, user: res.user};
      }
      return res as MfaChallengeResponse;
    },
    [persistUser],
  );

  const verifyMfaOtp = useCallback(
    async (params: {challengeId: string; otp: string}) => {
      const {token, user: authedUser} = await cyberApi.verifyOtp(params);
      setStoredToken(token);
      persistUser(authedUser);
      return authedUser;
    },
    [persistUser],
  );

  const resendMfaOtp = useCallback(async (challengeId: string) => {
    return cyberApi.resendOtp(challengeId);
  }, []);

  const startSignupMfa = useCallback(
    async (params: {name: string; email: string; password: string; role: UserRole}) => {
      return cyberApi.signup(params);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await cyberApi.logout();
      }
    } catch {
      // Proceed with local logout even if network call fails
    } finally {
      setStoredToken(null);
      persistUser(null);
    }
  }, [persistUser]);

  const updateUserProfile = useCallback(
    (updates: Partial<Pick<AuthUser, 'name' | 'email' | 'department'>>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const nextName = updates.name ?? prev.name;
        const updated: AuthUser = {
          ...prev,
          ...updates,
          avatarInitials: makeInitials(nextName),
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
        return updated;
      });
    },
    [],
  );

  const canAccessDomain = useCallback(
    (domain: SecurityDomain) => {
      if (!user) return false;
      return ROLES[user.role].allowedDomains.includes(domain);
    },
    [user],
  );

  const canAccessMainDashboard = useCallback(() => {
    if (!user) return false;
    return user.role === 'super_admin';
  }, [user]);

  const allowedDomains = useMemo<SecurityDomain[]>(
    () => (user ? ROLES[user.role].allowedDomains : []),
    [user],
  );
  const isSuperAdmin = user?.role === 'super_admin';
  const primaryDomain = !isSuperAdmin && allowedDomains.length === 1 ? allowedDomains[0] : null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isSuperAdmin,
      allowedDomains,
      primaryDomain,
      startLoginMfa,
      verifyMfaOtp,
      resendMfaOtp,
      startSignupMfa,
      logout,
      updateUserProfile,
      canAccessDomain,
      canAccessMainDashboard,
    }),
    [
      user,
      isSuperAdmin,
      allowedDomains,
      primaryDomain,
      startLoginMfa,
      verifyMfaOtp,
      resendMfaOtp,
      startSignupMfa,
      logout,
      updateUserProfile,
      canAccessDomain,
      canAccessMainDashboard,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
