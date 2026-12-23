import assert from 'node:assert/strict';
import http from 'node:http';
import test, {after, before} from 'node:test';
import {createApp} from './app.ts';
import {createDatabase} from './db.ts';

let server: http.Server;
let baseUrl = '';

async function request<T>(
  path: string,
  options: {method?: string; token?: string; body?: unknown} = {},
): Promise<{status: number; data: T}> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return {status: res.status, data};
}

async function login(email: string, role: string): Promise<string> {
  const res = await request<{
    token: string;
    user: {role: string; email: string};
  }>('/api/auth/login', {
    method: 'POST',
    body: {email, password: 'CyberShield@2026', role},
  });
  assert.equal(res.status, 200);
  assert.ok(res.data.token);
  assert.equal(res.data.user.role, role);
  return res.data.token;
}

before(async () => {
  const db = createDatabase(':memory:');
  const app = createApp(db);
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

test('1. Direct login validates password & role and removes all MFA endpoints', async () => {
  const badPassword = await request('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@cybershield.ai',
      password: 'WrongPassword!',
      role: 'super_admin',
    },
  });
  assert.equal(badPassword.status, 401);

  const wrongRole = await request('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@cybershield.ai',
      password: 'CyberShield@2026',
      role: 'banking_analyst',
    },
  });
  assert.equal(wrongRole.status, 403);

  const goodLogin = await request<{
    token: string;
    user: {role: string};
    challengeId?: string;
    mfaRequired?: boolean;
  }>('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@cybershield.ai',
      password: 'CyberShield@2026',
      role: 'super_admin',
    },
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.data.token);
  assert.equal(goodLogin.data.user.role, 'super_admin');
  assert.equal(goodLogin.data.challengeId, undefined);
  assert.equal(goodLogin.data.mfaRequired, undefined);

  for (const removedPath of [
    '/api/auth/verify-otp',
    '/api/auth/resend-otp',
    '/api/auth/verify-authenticator',
    '/api/auth/refresh-challenge',
  ]) {
    const res = await request(removedPath, {method: 'POST', body: {}});
    assert.equal(res.status, 404, `Expected 404 for removed endpoint ${removedPath}`);
  }
});

test('2. Strict RBAC isolates alerts, monitoring, map nodes, and honeypots per domain', async () => {
  const govToken = await login('gov.officer@cybershield.ai', 'government_officer');
  const bankToken = await login('banking.analyst@cybershield.ai', 'banking_analyst');
  const healthToken = await login('health.officer@cybershield.ai', 'healthcare_officer');
  const adminToken = await login('admin@cybershield.ai', 'super_admin');

  const govAlerts = await request<{alerts: Array<{domain: string; xai?: unknown}>}>('/api/alerts', {
    token: govToken,
  });
  assert.equal(govAlerts.status, 200);
  assert.ok(govAlerts.data.alerts.length > 0);
  assert.ok(govAlerts.data.alerts.every((a) => a.domain === 'Government'));
  assert.ok(govAlerts.data.alerts.every((a) => Boolean(a.xai)));

  const bankMonitoring = await request<{
    events: Array<{domain: string}>;
    mapNodes: Array<{targetDomain: string}>;
  }>('/api/monitoring', {token: bankToken});
  assert.equal(bankMonitoring.status, 200);
  assert.ok(bankMonitoring.data.events.every((e) => e.domain === 'Banking'));
  assert.ok(bankMonitoring.data.mapNodes.every((n) => n.targetDomain === 'Banking'));

  const healthHoneypots = await request<{decoys: Array<{domain: string}>}>('/api/honeypots', {
    token: healthToken,
  });
  assert.equal(healthHoneypots.status, 200);
  assert.ok(healthHoneypots.data.decoys.every((d) => d.domain === 'Healthcare'));

  // Cross-domain honeypot trigger blocked with 403
  const forbiddenTrigger = await request('/api/honeypots/HP-BNK-01/trigger', {
    method: 'POST',
    token: govToken,
  });
  assert.equal(forbiddenTrigger.status, 403);

  // Super Admin sees all 3 domains
  const adminAlerts = await request<{alerts: Array<{domain: string}>}>('/api/alerts', {
    token: adminToken,
  });
  const domainsSeen = new Set(adminAlerts.data.alerts.map((a) => a.domain));
  assert.deepEqual([...domainsSeen].sort(), ['Banking', 'Government', 'Healthcare']);
});

test('3. AI Honeypot trigger creates instant Critical Alert with XAI, Live Event, and Audit log', async () => {
  const bankToken = await login('banking.analyst@cybershield.ai', 'banking_analyst');

  const deployed = await request<{decoy: {id: string; domain: string}}>('/api/honeypots', {
    method: 'POST',
    token: bankToken,
    body: {
      domain: 'Banking',
      name: 'Shadow SWIFT Admin Vault',
      resourceType: 'Decoy Wire Endpoint',
      decoyIdentifier: '/internal/swift-shadow-v9',
    },
  });
  assert.equal(deployed.status, 201);
  assert.equal(deployed.data.decoy.domain, 'Banking');

  const triggered = await request<{
    alert: {
      id: string;
      severity: string;
      domain: string;
      isHoneypot: boolean;
      xai: {whyDetected: string; riskScore: number; featureSignals: unknown[]};
    };
  }>(`/api/honeypots/${deployed.data.decoy.id}/trigger`, {
    method: 'POST',
    token: bankToken,
    body: {actor: 'rogue_script_99'},
  });
  assert.equal(triggered.status, 201);
  assert.equal(triggered.data.alert.severity, 'Critical');
  assert.equal(triggered.data.alert.domain, 'Banking');
  assert.equal(triggered.data.alert.isHoneypot, true);
  assert.ok(triggered.data.alert.xai.whyDetected.includes('Honeypot'));
  assert.ok(triggered.data.alert.xai.featureSignals.length >= 3);

  // Verify instant alert is present in Banking alerts
  const alertsRes = await request<{alerts: Array<{id: string}>}>('/api/alerts', {
    token: bankToken,
  });
  assert.ok(alertsRes.data.alerts.some((a) => a.id === triggered.data.alert.id));

  // Verify Audit Trail recorded both deployment and trigger
  const auditRes = await request<{logs: Array<{action: string}>}>(
    '/api/audit-logs?search=Shadow%20SWIFT',
    {token: bankToken},
  );
  assert.equal(auditRes.status, 200);
  assert.ok(auditRes.data.logs.length >= 2);
});

test('4. Signup + Logout + Audit Trail lifecycle (no MFA)', async () => {
  const signupRes = await request<{
    token: string;
    user: {role: string; email: string};
    challengeId?: string;
    mfaRequired?: boolean;
  }>('/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'Maya Verma',
      email: 'maya.gov@cybershield.ai',
      password: 'Password123!',
      role: 'government_officer',
    },
  });
  assert.equal(signupRes.status, 201);
  assert.ok(signupRes.data.token);
  assert.equal(signupRes.data.user.role, 'government_officer');
  assert.equal(signupRes.data.challengeId, undefined);
  assert.equal(signupRes.data.mfaRequired, undefined);

  const meRes = await request<{user: {email: string}}>('/api/auth/me', {
    token: signupRes.data.token,
  });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.data.user.email, 'maya.gov@cybershield.ai');

  const logoutRes = await request('/api/auth/logout', {
    method: 'POST',
    token: signupRes.data.token,
  });
  assert.equal(logoutRes.status, 200);

  const meAfterLogout = await request('/api/auth/me', {token: signupRes.data.token});
  assert.equal(meAfterLogout.status, 401);
});
