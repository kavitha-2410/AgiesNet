import type {
  AlertStatus,
  AuditCategory,
  AuditLogEntry,
  AuthUser,
  ChatMessage,
  HoneypotDecoy,
  HoneypotHit,
  LiveThreatEvent,
  MfaChallengeResponse,
  SecurityAlert,
  SecurityDomain,
  ThreatMapNode,
  UserRole,
  UserSettingsState,
} from '../types/cyber';

const TOKEN_STORAGE_KEY = 'cybershield_auth_token';

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(path, {
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof (payload as {error?: unknown}).error === 'string'
        ? (payload as {error: string}).error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload as T;
}

export const cyberApi = {
  loginStep1(params: {email: string; password: string; role: UserRole}) {
    return apiRequest<
      | MfaChallengeResponse
      | {mfaRequired: false; token: string; user: AuthUser}
    >('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  verifyOtp(params: {challengeId: string; otp: string}) {
    return apiRequest<{token: string; user: AuthUser}>('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  resendOtp(challengeId: string) {
    return apiRequest<{
      challengeId: string;
      maskedEmail: string;
      expiresInSeconds: number;
      demoOtpPreview: string;
      message: string;
    }>('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({challengeId}),
    });
  },

  signup(params: {name: string; email: string; password: string; role: UserRole}) {
    return apiRequest<MfaChallengeResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  logout() {
    return apiRequest<{success: boolean}>('/api/auth/logout', {method: 'POST'});
  },

  getMe() {
    return apiRequest<{user: AuthUser}>('/api/auth/me');
  },

  getAlerts() {
    return apiRequest<{alerts: SecurityAlert[]}>('/api/alerts');
  },

  updateAlertStatus(id: string, status: AlertStatus) {
    return apiRequest<{success: boolean; id: string; status: AlertStatus}>(
      `/api/alerts/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({status}),
      },
    );
  },

  getMonitoring() {
    return apiRequest<{events: LiveThreatEvent[]; mapNodes: ThreatMapNode[]}>(
      '/api/monitoring',
    );
  },

  simulateMonitoringThreat() {
    return apiRequest<{event: LiveThreatEvent}>('/api/monitoring/simulate', {
      method: 'POST',
    });
  },

  getHoneypots() {
    return apiRequest<{decoys: HoneypotDecoy[]; hits: HoneypotHit[]}>('/api/honeypots');
  },

  deployHoneypot(params: {
    domain: SecurityDomain;
    name: string;
    resourceType: string;
    decoyIdentifier: string;
    classification?: string;
    baitValue?: string;
  }) {
    return apiRequest<{decoy: HoneypotDecoy}>('/api/honeypots', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  toggleHoneypot(id: string) {
    return apiRequest<{id: string; status: HoneypotDecoy['status']}>(
      `/api/honeypots/${encodeURIComponent(id)}/toggle`,
      {method: 'PATCH'},
    );
  },

  triggerHoneypot(id: string, params?: {actor?: string; actionAttempted?: string}) {
    return apiRequest<{alert: SecurityAlert; hit: HoneypotHit}>(
      `/api/honeypots/${encodeURIComponent(id)}/trigger`,
      {
        method: 'POST',
        body: JSON.stringify(params ?? {}),
      },
    );
  },

  getAuditLogs(params?: {
    search?: string;
    category?: string;
    outcome?: string;
    domain?: string;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.outcome && params.outcome !== 'All') qs.set('outcome', params.outcome);
    if (params?.domain && params.domain !== 'All') qs.set('domain', params.domain);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<{logs: AuditLogEntry[]}>(`/api/audit-logs${suffix}`);
  },

  recordAuditEvent(params: {
    category: AuditCategory;
    action: string;
    resource?: string;
    domain?: SecurityDomain | 'System';
    outcome?: 'Success' | 'Blocked' | 'Flagged';
    details?: string;
  }) {
    return apiRequest<{id: string}>('/api/audit-logs', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  chatCopilot(prompt: string) {
    return apiRequest<Omit<ChatMessage, 'id' | 'timestamp'>>('/api/copilot/chat', {
      method: 'POST',
      body: JSON.stringify({prompt}),
    });
  },

  getSettings() {
    return apiRequest<{settings: UserSettingsState}>('/api/settings');
  },

  saveSettings(settings: UserSettingsState, section?: string) {
    return apiRequest<{settings: UserSettingsState}>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({settings, section}),
    });
  },
};
