import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {ROLES} from '../data/mockData';
import {
  cyberApi,
  getStoredToken,
  isBackendUnavailableError,
  setStoredToken,
} from '../services/api';
import type {AuthUser, SecurityDomain, UserRole} from '../types/cyber';

const STORAGE_KEY = 'cybershield_auth_user';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  allowedDomains: SecurityDomain[];
  primaryDomain: SecurityDomain | null;
  login: (params: {email: string; password: string; role: UserRole}) => Promise<AuthUser>;
  signup: (params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<AuthUser>;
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

const DEMO_TOKEN_PREFIX = 'demo-';

function buildDemoUser(params: {email: string; role: UserRole; name?: string}): AuthUser {
  const roleDef = ROLES[params.role];
  const resolvedName = params.name?.trim() || roleDef.defaultName;
  const resolvedEmail = params.email.trim().toLowerCase() || roleDef.defaultEmail;
  const department =
    params.role === 'super_admin'
      ? 'Global SOC Command'
      : `${roleDef.allowedDomains[0]} Cyber Defense`;
  return {
    id: `demo-${params.role}`,
    name: resolvedName,
    email: resolvedEmail,
    role: params.role,
    department,
    avatarInitials: makeInitials(resolvedName),
    lastLogin: new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'}),
  };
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

  // Sync active token with backend on mount (skip in frontend-only demo mode)
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      if (user) persistUser(null);
      return;
    }
    if (token.startsWith(DEMO_TOKEN_PREFIX)) {
      return;
    }
    cyberApi
      .getMe()
      .then(({user: freshUser}) => {
        persistUser(freshUser);
      })
      .catch((err) => {
        if (isBackendUnavailableError(err)) {
          return;
        }
        setStoredToken(null);
        persistUser(null);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (params: {email: string; password: string; role: UserRole}) => {
      try {
        const {token, user: authedUser} = await cyberApi.login(params);
        setStoredToken(token);
        persistUser(authedUser);
        return authedUser;
      } catch (err) {
        if (!isBackendUnavailableError(err)) {
          throw err;
        }
        const demoUser = buildDemoUser({email: params.email, role: params.role});
        setStoredToken(`${DEMO_TOKEN_PREFIX}${params.role}-${Date.now()}`);
        persistUser(demoUser);
        return demoUser;
      }
    },
    [persistUser],
  );

  const signup = useCallback(
    async (params: {name: string; email: string; password: string; role: UserRole}) => {
      try {
        const {token, user: authedUser} = await cyberApi.signup(params);
        setStoredToken(token);
        persistUser(authedUser);
        return authedUser;
      } catch (err) {
        if (!isBackendUnavailableError(err)) {
          throw err;
        }
        const demoUser = buildDemoUser({
          name: params.name,
          email: params.email,
          role: params.role,
        });
        setStoredToken(`${DEMO_TOKEN_PREFIX}${params.role}-${Date.now()}`);
        persistUser(demoUser);
        return demoUser;
      }
    },
    [persistUser],
  );

  const logout = useCallback(async () => {
    try {
      const token = getStoredToken();
      if (token && !token.startsWith(DEMO_TOKEN_PREFIX)) {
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
      login,
      signup,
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
      login,
      signup,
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
