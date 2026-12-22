import crypto from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import express, {type NextFunction, type Request, type Response} from 'express';
import {
  DEFAULT_SETTINGS,
  ROLES,
  SIMULATED_EVENT_POOL,
  generateMockCopilotReply,
} from '../src/data/mockData.ts';
import type {
  AlertStatus,
  AuditCategory,
  AuditLogEntry,
  HoneypotDecoy,
  HoneypotHit,
  LiveThreatEvent,
  SecurityAlert,
  SecurityDomain,
  ThreatMapNode,
  UserRole,
  UserSettingsState,
} from '../src/types/cyber.ts';
import {hashPassword, verifyPassword} from './db.ts';
import {buildXaiExplanation} from './xaiEngine.ts';

interface DbUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  department: string;
  mfa_enabled: number;
}

interface AuthedRequest extends Request {
  authUser?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    department: string;
    mfaEnabled: boolean;
    allowedDomains: SecurityDomain[];
    isSuperAdmin: boolean;
    token: string;
  };
}

function nowFormatted(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

function nowTime12(): string {
  return new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
}

function nowTime24(): string {
  return new Date().toLocaleTimeString('en-GB', {hour12: false});
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'CS';
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const shown = local.slice(0, 2);
  return `${shown}***@${domain}`;
}

function clientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.ip || '127.0.0.1';
}

function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

function formatUserPayload(user: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  mfaEnabled?: boolean;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    avatarInitials: makeInitials(user.name),
    lastLogin: nowTime12(),
    mfaEnabled: user.mfaEnabled ?? true,
  };
}

export function createApp(db: DatabaseSync) {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  const recordAudit = (params: {
    user: string;
    userName: string;
    role: string;
    domain: SecurityDomain | 'System';
    category: AuditCategory;
    action: string;
    resource: string;
    outcome: 'Success' | 'Blocked' | 'Flagged';
    ipAddress: string;
    details: string;
  }) => {
    const id = `AUD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex')}`;
    db.prepare(`
      INSERT INTO audit_logs (
        id, timestamp, user, user_name, role, domain, category,
        action, resource, outcome, ip_address, details, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      nowFormatted(),
      params.user,
      params.userName,
      params.role,
      params.domain,
      params.category,
      params.action,
      params.resource,
      params.outcome,
      params.ipAddress,
      params.details,
      Date.now(),
    );
    return id;
  };

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({error: 'Authentication required'});
      return;
    }

    const session = db
      .prepare('SELECT token, user_id, role, expires_at FROM sessions WHERE token = ?')
      .get(token) as {token: string; user_id: string; role: UserRole; expires_at: number} | undefined;

    if (!session || session.expires_at < Date.now()) {
      res.status(401).json({error: 'Session expired or invalid'});
      return;
    }

    const userRow = db
      .prepare('SELECT id, name, email, role, department, mfa_enabled FROM users WHERE id = ?')
      .get(session.user_id) as Omit<DbUserRow, 'password_hash'> | undefined;

    if (!userRow || !ROLES[userRow.role]) {
      res.status(401).json({error: 'User record unavailable'});
      return;
    }

    const allowedDomains = ROLES[userRow.role].allowedDomains;
    req.authUser = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
      department: userRow.department,
      mfaEnabled: Boolean(userRow.mfa_enabled),
      allowedDomains,
      isSuperAdmin: userRow.role === 'super_admin',
      token,
    };
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok', service: 'CyberShield AI API', timestamp: new Date().toISOString()});
  });

  // --------------------------------------------------------------------------
  // Authentication & MFA (OTP) Endpoints
  // --------------------------------------------------------------------------
  app.post('/api/auth/login', (req, res) => {
    const {email, password, role} = req.body as {
      email?: string;
      password?: string;
      role?: UserRole;
    };

    if (!email?.trim() || !password?.trim() || !role || !ROLES[role]) {
      res.status(400).json({error: 'Valid email, password, and role are required.'});
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    let userRow = db
      .prepare('SELECT * FROM users WHERE lower(email) = ?')
      .get(normalizedEmail) as DbUserRow | undefined;

    if (!userRow) {
      // Allow demo role login if user uses custom email matching a role, or verify existing demo user
      const roleDefault = ROLES[role];
      userRow = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(`usr-${role}`) as DbUserRow | undefined;

      if (!userRow) {
        res.status(401).json({error: 'Invalid credentials'});
        return;
      }

      // If logging into default role account, verify password against stored hash (or default demo password)
      if (!verifyPassword(password, userRow.password_hash) && password !== 'CyberShield@2026') {
        recordAudit({
          user: normalizedEmail,
          userName: roleDefault.defaultName,
          role: roleDefault.label,
          domain: role === 'super_admin' ? 'System' : roleDefault.allowedDomains[0],
          category: 'AUTH',
          action: 'Failed login attempt (invalid password)',
          resource: 'CyberShield Auth Gateway',
          outcome: 'Blocked',
          ipAddress: clientIp(req),
          details: `Rejected credential login for role ${roleDefault.label}`,
        });
        res.status(401).json({error: 'Invalid password for selected role.'});
        return;
      }
    } else {
      if (userRow.role !== role) {
        recordAudit({
          user: userRow.email,
          userName: userRow.name,
          role: ROLES[userRow.role].label,
          domain: userRow.role === 'super_admin' ? 'System' : ROLES[userRow.role].allowedDomains[0],
          category: 'AUTH',
          action: `Role mismatch during login (attempted ${ROLES[role].label})`,
          resource: 'CyberShield Auth Gateway',
          outcome: 'Blocked',
          ipAddress: clientIp(req),
          details: `Account is bound to ${ROLES[userRow.role].label}`,
        });
        res.status(403).json({
          error: `This account is assigned to ${ROLES[userRow.role].label}. Please select that role.`,
        });
        return;
      }

      if (!verifyPassword(password, userRow.password_hash)) {
        recordAudit({
          user: userRow.email,
          userName: userRow.name,
          role: ROLES[userRow.role].label,
          domain: userRow.role === 'super_admin' ? 'System' : ROLES[userRow.role].allowedDomains[0],
          category: 'AUTH',
          action: 'Failed login attempt (invalid password)',
          resource: 'CyberShield Auth Gateway',
          outcome: 'Blocked',
          ipAddress: clientIp(req),
          details: 'Password verification failed',
        });
        res.status(401).json({error: 'Invalid email or password.'});
        return;
      }
    }

    const activeRole = userRow.role;
    const roleDef = ROLES[activeRole];
    const scopeDomain: SecurityDomain | 'System' =
      activeRole === 'super_admin' ? 'System' : roleDef.allowedDomains[0];

    // If MFA is disabled on user account, issue direct session
    if (!userRow.mfa_enabled) {
      const token = crypto.randomBytes(32).toString('hex');
      db.prepare(
        'INSERT INTO sessions (token, user_id, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
      ).run(token, userRow.id, activeRole, new Date().toISOString(), Date.now() + 86400_000);

      recordAudit({
        user: userRow.email,
        userName: userRow.name,
        role: roleDef.label,
        domain: scopeDomain,
        category: 'AUTH',
        action: 'User logged in (MFA disabled)',
        resource: 'CyberShield Auth Gateway',
        outcome: 'Success',
        ipAddress: clientIp(req),
        details: `Authenticated as ${roleDef.label}`,
      });

      res.json({
        mfaRequired: false,
        token,
        user: formatUserPayload({
          id: userRow.id,
          name: userRow.name,
          email: userRow.email,
          role: activeRole,
          department: userRow.department,
          mfaEnabled: false,
        }),
      });
      return;
    }

    // Create 6-digit MFA OTP challenge
    const challengeId = `mfa-${crypto.randomUUID()}`;
    const otpCode = generateSixDigitOtp();
    const expiresAt = Date.now() + 5 * 60 * 1000;

    db.prepare(`
      INSERT INTO mfa_challenges (id, user_id, email, role, otp_code, expires_at, attempts, verified, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)
    `).run(challengeId, userRow.id, userRow.email, activeRole, otpCode, expiresAt, new Date().toISOString());

    recordAudit({
      user: userRow.email,
      userName: userRow.name,
      role: roleDef.label,
      domain: scopeDomain,
      category: 'AUTH',
      action: 'MFA OTP challenge issued for login',
      resource: 'MFA Verification Service',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `6-digit OTP issued for ${roleDef.label}`,
    });

    res.json({
      mfaRequired: true,
      challengeId,
      email: userRow.email,
      maskedEmail: maskEmail(userRow.email),
      role: activeRole,
      expiresInSeconds: 300,
      demoOtpPreview: otpCode,
      message: '6-digit verification code generated. Enter OTP to complete login.',
    });
  });

  app.post('/api/auth/verify-otp', (req, res) => {
    const {challengeId, otp} = req.body as {challengeId?: string; otp?: string};

    if (!challengeId || !otp?.trim()) {
      res.status(400).json({error: 'Challenge ID and 6-digit OTP are required.'});
      return;
    }

    const challenge = db
      .prepare('SELECT * FROM mfa_challenges WHERE id = ?')
      .get(challengeId) as
      | {
          id: string;
          user_id: string;
          email: string;
          role: UserRole;
          otp_code: string;
          expires_at: number;
          attempts: number;
          verified: number;
        }
      | undefined;

    if (!challenge) {
      res.status(404).json({error: 'MFA challenge not found. Please sign in again.'});
      return;
    }

    if (challenge.verified) {
      res.status(400).json({error: 'This verification code has already been used.'});
      return;
    }

    if (challenge.expires_at < Date.now()) {
      res.status(400).json({error: 'Verification code expired. Please resend a new OTP.'});
      return;
    }

    if (challenge.attempts >= 5) {
      res.status(429).json({error: 'Too many invalid OTP attempts. Please start login again.'});
      return;
    }

    const userRow = db
      .prepare('SELECT id, name, email, role, department, mfa_enabled FROM users WHERE id = ?')
      .get(challenge.user_id) as Omit<DbUserRow, 'password_hash'> | undefined;

    if (!userRow) {
      res.status(404).json({error: 'Account not found.'});
      return;
    }

    const roleDef = ROLES[userRow.role];
    const scopeDomain: SecurityDomain | 'System' =
      userRow.role === 'super_admin' ? 'System' : roleDef.allowedDomains[0];

    if (otp.trim() !== challenge.otp_code) {
      db.prepare('UPDATE mfa_challenges SET attempts = attempts + 1 WHERE id = ?').run(challengeId);
      recordAudit({
        user: userRow.email,
        userName: userRow.name,
        role: roleDef.label,
        domain: scopeDomain,
        category: 'AUTH',
        action: 'Invalid MFA OTP entered',
        resource: 'MFA Verification Service',
        outcome: 'Blocked',
        ipAddress: clientIp(req),
        details: `Attempt #${challenge.attempts + 1} rejected`,
      });
      res.status(401).json({error: 'Incorrect 6-digit OTP code. Please verify and try again.'});
      return;
    }

    db.prepare('UPDATE mfa_challenges SET verified = 1 WHERE id = ?').run(challengeId);

    const token = crypto.randomBytes(32).toString('hex');
    db.prepare(
      'INSERT INTO sessions (token, user_id, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
    ).run(token, userRow.id, userRow.role, new Date().toISOString(), Date.now() + 86400_000);

    recordAudit({
      user: userRow.email,
      userName: userRow.name,
      role: roleDef.label,
      domain: scopeDomain,
      category: 'AUTH',
      action: 'MFA verified & user logged in',
      resource: 'CyberShield Auth Gateway',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Second-step OTP verified for ${roleDef.label}`,
    });

    res.json({
      token,
      user: formatUserPayload({
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        department: userRow.department,
        mfaEnabled: Boolean(userRow.mfa_enabled),
      }),
    });
  });

  app.post('/api/auth/resend-otp', (req, res) => {
    const {challengeId} = req.body as {challengeId?: string};
    if (!challengeId) {
      res.status(400).json({error: 'Challenge ID is required.'});
      return;
    }
    const challenge = db
      .prepare('SELECT * FROM mfa_challenges WHERE id = ?')
      .get(challengeId) as
      | {id: string; email: string; role: UserRole; verified: number}
      | undefined;

    if (!challenge || challenge.verified) {
      res.status(404).json({error: 'Active MFA challenge not found.'});
      return;
    }

    const nextOtp = generateSixDigitOtp();
    db.prepare(
      'UPDATE mfa_challenges SET otp_code = ?, expires_at = ?, attempts = 0 WHERE id = ?',
    ).run(nextOtp, Date.now() + 5 * 60 * 1000, challengeId);

    res.json({
      challengeId,
      maskedEmail: maskEmail(challenge.email),
      expiresInSeconds: 300,
      demoOtpPreview: nextOtp,
      message: 'A new 6-digit OTP has been issued.',
    });
  });

  app.post('/api/auth/signup', (req, res) => {
    const {name, email, password, role} = req.body as {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
    };

    if (!name?.trim() || !email?.trim() || !password || password.length < 6 || !role || !ROLES[role]) {
      res.status(400).json({error: 'Valid name, email, role, and 6+ character password are required.'});
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db
      .prepare('SELECT id FROM users WHERE lower(email) = ?')
      .get(normalizedEmail) as {id: string} | undefined;

    if (existing) {
      res.status(409).json({error: 'An account with this email already exists.'});
      return;
    }

    const userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
    const roleDef = ROLES[role];
    const dept =
      role === 'super_admin' ? 'Global SOC Command' : `${roleDef.allowedDomains[0]} Cyber Defense`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, department, mfa_enabled, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `).run(userId, name.trim(), normalizedEmail, hashPassword(password), role, dept, now);

    const userSettings: UserSettingsState = {
      ...DEFAULT_SETTINGS,
      profile: {
        ...DEFAULT_SETTINGS.profile,
        fullName: name.trim(),
        email: normalizedEmail,
        department: dept,
      },
    };
    db.prepare('INSERT INTO user_settings (user_id, settings_json, updated_at) VALUES (?, ?, ?)').run(
      userId,
      JSON.stringify(userSettings),
      now,
    );

    const challengeId = `mfa-${crypto.randomUUID()}`;
    const otpCode = generateSixDigitOtp();
    db.prepare(`
      INSERT INTO mfa_challenges (id, user_id, email, role, otp_code, expires_at, attempts, verified, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)
    `).run(challengeId, userId, normalizedEmail, role, otpCode, Date.now() + 5 * 60 * 1000, now);

    const scopeDomain: SecurityDomain | 'System' =
      role === 'super_admin' ? 'System' : roleDef.allowedDomains[0];

    recordAudit({
      user: normalizedEmail,
      userName: name.trim(),
      role: roleDef.label,
      domain: scopeDomain,
      category: 'AUTH',
      action: 'New user registered & MFA challenge issued',
      resource: 'Identity Provisioning',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Account provisioned for ${roleDef.label}`,
    });

    res.status(201).json({
      mfaRequired: true,
      challengeId,
      email: normalizedEmail,
      maskedEmail: maskEmail(normalizedEmail),
      role,
      expiresInSeconds: 300,
      demoOtpPreview: otpCode,
      message: 'Account created! Enter the 6-digit MFA OTP to activate your session.',
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const roleDef = ROLES[auth.role];
    db.prepare('DELETE FROM sessions WHERE token = ?').run(auth.token);

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: roleDef.label,
      domain: auth.isSuperAdmin ? 'System' : auth.allowedDomains[0],
      category: 'AUTH',
      action: 'User logged out',
      resource: 'CyberShield Auth Gateway',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Session terminated by ${auth.name}`,
    });

    res.json({success: true});
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    res.json({user: formatUserPayload(auth)});
  });

  // --------------------------------------------------------------------------
  // Security Alerts (Strictly Role-Scoped) + XAI
  // --------------------------------------------------------------------------
  app.get('/api/alerts', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const placeholders = auth.allowedDomains.map(() => '?').join(', ');
    const rows = db
      .prepare(`SELECT * FROM alerts WHERE domain IN (${placeholders}) ORDER BY sort_order DESC`)
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const alerts: SecurityAlert[] = rows.map((r) => ({
      id: String(r.id),
      timestamp: String(r.timestamp),
      date: String(r.date),
      domain: r.domain as SecurityDomain,
      title: String(r.title),
      description: String(r.description),
      severity: r.severity as SecurityAlert['severity'],
      status: r.status as AlertStatus,
      sourceIp: String(r.source_ip),
      location: String(r.location),
      affectedAsset: String(r.affected_asset),
      riskScore: Number(r.risk_score),
      recommendedAction: String(r.recommended_action),
      isHoneypot: Boolean(r.is_honeypot),
      xai: JSON.parse(String(r.xai_json)),
    }));

    res.json({alerts});
  });

  app.patch('/api/alerts/:id/status', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {id} = req.params;
    const {status} = req.body as {status?: AlertStatus};
    if (!status || !['New', 'Investigating', 'Resolved'].includes(status)) {
      res.status(400).json({error: 'Valid alert status required'});
      return;
    }

    const row = db
      .prepare('SELECT id, domain, title FROM alerts WHERE id = ?')
      .get(id) as {id: string; domain: SecurityDomain; title: string} | undefined;

    if (!row) {
      res.status(404).json({error: 'Alert not found'});
      return;
    }

    if (!auth.allowedDomains.includes(row.domain)) {
      res.status(403).json({error: 'Access denied for this security domain'});
      return;
    }

    db.prepare('UPDATE alerts SET status = ? WHERE id = ?').run(status, id);
    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: row.domain,
      category: 'SECURITY_ACTION',
      action: `Marked alert ${id} as ${status}`,
      resource: row.title,
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Alert status updated to ${status} in ${row.domain}`,
    });

    res.json({success: true, id, status});
  });

  // --------------------------------------------------------------------------
  // Live Threat Monitoring & Global Map (Strictly Role-Scoped) + XAI
  // --------------------------------------------------------------------------
  app.get('/api/monitoring', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const placeholders = auth.allowedDomains.map(() => '?').join(', ');

    const eventRows = db
      .prepare(
        `SELECT * FROM live_events WHERE domain IN (${placeholders}) ORDER BY created_at_ms DESC LIMIT 30`,
      )
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const nodeRows = db
      .prepare(`SELECT * FROM map_nodes WHERE target_domain IN (${placeholders})`)
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const events: LiveThreatEvent[] = eventRows.map((r) => ({
      id: String(r.id),
      time: String(r.time),
      domain: r.domain as SecurityDomain,
      eventType: r.event_type as LiveThreatEvent['eventType'],
      message: String(r.message),
      severity: r.severity as LiveThreatEvent['severity'],
      riskScore: Number(r.risk_score),
      sourceIp: String(r.source_ip),
      city: String(r.city),
      country: String(r.country),
      location: String(r.location),
      region: String(r.region),
      mapNodeId: String(r.map_node_id),
      blocked: Boolean(r.blocked),
      isHoneypot: Boolean(r.is_honeypot),
      xai: JSON.parse(String(r.xai_json)),
    }));

    const mapNodes: ThreatMapNode[] = nodeRows.map((n) => ({
      id: String(n.id),
      region: String(n.region),
      city: String(n.city),
      country: String(n.country),
      x: Number(n.x),
      y: Number(n.y),
      targetDomain: n.target_domain as SecurityDomain,
      threatType: String(n.threat_type),
      severity: n.severity as ThreatMapNode['severity'],
      riskScore: Number(n.risk_score),
      activeThreats: Number(n.active_threats),
      sourceIp: String(n.source_ip),
      lastSeen: String(n.last_seen),
      summary: String(n.summary),
    }));

    res.json({events, mapNodes});
  });

  app.post('/api/monitoring/simulate', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const pool = SIMULATED_EVENT_POOL.filter((item) => auth.allowedDomains.includes(item.domain));
    const template = pool[crypto.randomInt(0, pool.length)];

    const time24 = nowTime24();
    const eventId = `EVT-${Date.now().toString().slice(-5)}`;
    const xai = buildXaiExplanation({
      domain: template.domain,
      title: template.eventType,
      description: template.message,
      affectedAsset: `${template.domain} Edge Monitor`,
      riskScore: template.riskScore,
      recommendedAction: template.blocked
        ? 'Automated firewall rule applied; review session trace.'
        : 'Escalate anomaly to domain officer for verification.',
      sourceIp: template.sourceIp,
      location: template.location,
    });

    db.prepare(`
      INSERT INTO live_events (
        id, time, domain, event_type, message, severity, risk_score,
        source_ip, city, country, location, region, map_node_id,
        blocked, is_honeypot, xai_json, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      eventId,
      time24,
      template.domain,
      template.eventType,
      template.message,
      template.severity,
      template.riskScore,
      template.sourceIp,
      template.city,
      template.country,
      template.location,
      template.region,
      template.mapNodeId,
      template.blocked ? 1 : 0,
      JSON.stringify(xai),
      Date.now(),
    );

    db.prepare(`
      UPDATE map_nodes
      SET threat_type = ?, severity = ?, risk_score = ?, source_ip = ?,
          last_seen = ?, active_threats = active_threats + 1, summary = ?
      WHERE id = ?
    `).run(
      template.eventType,
      template.severity,
      template.riskScore,
      template.sourceIp,
      time24,
      template.message,
      template.mapNodeId,
    );

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: template.domain,
      category: 'SECURITY_ACTION',
      action: `Simulated live threat telemetry (${template.eventType})`,
      resource: template.location,
      outcome: template.blocked ? 'Blocked' : 'Flagged',
      ipAddress: template.sourceIp,
      details: template.message,
    });

    const event: LiveThreatEvent = {
      ...template,
      id: eventId,
      time: time24,
      xai,
    };

    res.status(201).json({event});
  });

  // --------------------------------------------------------------------------
  // AI Honeypot System (Decoys, Hits, Instant Alerts + XAI)
  // --------------------------------------------------------------------------
  app.get('/api/honeypots', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const placeholders = auth.allowedDomains.map(() => '?').join(', ');

    const decoyRows = db
      .prepare(`SELECT * FROM honeypot_decoys WHERE domain IN (${placeholders}) ORDER BY hit_count DESC, id ASC`)
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const hitRows = db
      .prepare(`SELECT * FROM honeypot_hits WHERE domain IN (${placeholders}) ORDER BY created_at DESC LIMIT 30`)
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const decoys: HoneypotDecoy[] = decoyRows.map((d) => ({
      id: String(d.id),
      domain: d.domain as SecurityDomain,
      name: String(d.name),
      resourceType: String(d.resource_type),
      decoyIdentifier: String(d.decoy_identifier),
      classification: String(d.classification),
      baitValue: String(d.bait_value),
      status: d.status as HoneypotDecoy['status'],
      hitCount: Number(d.hit_count),
      lastTriggeredAt: d.last_triggered_at ? String(d.last_triggered_at) : null,
      createdAt: String(d.created_at),
    }));

    const hits: HoneypotHit[] = hitRows.map((h) => ({
      id: String(h.id),
      decoyId: String(h.decoy_id),
      decoyName: String(h.decoy_name),
      domain: h.domain as SecurityDomain,
      actor: String(h.actor),
      sourceIp: String(h.source_ip),
      location: String(h.location),
      actionAttempted: String(h.action_attempted),
      alertId: String(h.alert_id),
      riskScore: Number(h.risk_score),
      createdAt: String(h.created_at),
    }));

    res.json({decoys, hits});
  });

  app.post('/api/honeypots', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {domain, name, resourceType, decoyIdentifier, classification, baitValue} = req.body as {
      domain?: SecurityDomain;
      name?: string;
      resourceType?: string;
      decoyIdentifier?: string;
      classification?: string;
      baitValue?: string;
    };

    const targetDomain: SecurityDomain =
      auth.isSuperAdmin && domain && ['Government', 'Banking', 'Healthcare'].includes(domain)
        ? domain
        : auth.allowedDomains[0];

    if (!auth.allowedDomains.includes(targetDomain)) {
      res.status(403).json({error: 'Access denied for target domain'});
      return;
    }

    if (!name?.trim() || !resourceType?.trim() || !decoyIdentifier?.trim()) {
      res.status(400).json({error: 'Name, resource type, and decoy identifier are required.'});
      return;
    }

    const prefix = targetDomain === 'Government' ? 'GOV' : targetDomain === 'Banking' ? 'BNK' : 'HLT';
    const id = `HP-${prefix}-${Date.now().toString().slice(-4)}`;
    const now = nowFormatted();

    db.prepare(`
      INSERT INTO honeypot_decoys (
        id, domain, name, resource_type, decoy_identifier, classification,
        bait_value, status, hit_count, last_triggered_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', 0, NULL, ?)
    `).run(
      id,
      targetDomain,
      name.trim(),
      resourceType.trim(),
      decoyIdentifier.trim(),
      classification?.trim() || 'Deception Trap',
      baitValue?.trim() || 'Synthetic high-value bait record',
      now,
    );

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: targetDomain,
      category: 'MODIFICATION',
      action: `Deployed new AI Honeypot decoy: ${name.trim()}`,
      resource: decoyIdentifier.trim(),
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Added ${resourceType.trim()} trap in ${targetDomain}`,
    });

    const decoy: HoneypotDecoy = {
      id,
      domain: targetDomain,
      name: name.trim(),
      resourceType: resourceType.trim(),
      decoyIdentifier: decoyIdentifier.trim(),
      classification: classification?.trim() || 'Deception Trap',
      baitValue: baitValue?.trim() || 'Synthetic high-value bait record',
      status: 'Active',
      hitCount: 0,
      lastTriggeredAt: null,
      createdAt: now,
    };

    res.status(201).json({decoy});
  });

  app.patch('/api/honeypots/:id/toggle', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {id} = req.params;
    const decoy = db
      .prepare('SELECT id, domain, name, status FROM honeypot_decoys WHERE id = ?')
      .get(id) as {id: string; domain: SecurityDomain; name: string; status: string} | undefined;

    if (!decoy) {
      res.status(404).json({error: 'Honeypot decoy not found'});
      return;
    }
    if (!auth.allowedDomains.includes(decoy.domain)) {
      res.status(403).json({error: 'Access denied for this domain'});
      return;
    }

    const nextStatus = decoy.status === 'Disabled' ? 'Active' : 'Disabled';
    db.prepare('UPDATE honeypot_decoys SET status = ? WHERE id = ?').run(nextStatus, id);

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: decoy.domain,
      category: 'SECURITY_ACTION',
      action: `${nextStatus === 'Active' ? 'Armed' : 'Disabled'} honeypot decoy ${decoy.name}`,
      resource: decoy.id,
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Status changed from ${decoy.status} to ${nextStatus}`,
    });

    res.json({id, status: nextStatus});
  });

  app.post('/api/honeypots/:id/trigger', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {id} = req.params;
    const {actor, actionAttempted} = req.body as {actor?: string; actionAttempted?: string};

    const decoy = db
      .prepare('SELECT * FROM honeypot_decoys WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;

    if (!decoy) {
      res.status(404).json({error: 'Honeypot decoy not found'});
      return;
    }

    const domain = decoy.domain as SecurityDomain;
    if (!auth.allowedDomains.includes(domain)) {
      res.status(403).json({error: 'Access denied for this domain'});
      return;
    }

    if (decoy.status === 'Disabled') {
      res.status(400).json({error: 'Honeypot trap is currently disabled. Re-arm it first.'});
      return;
    }

    const originPool: Record<
      SecurityDomain,
      {ip: string; city: string; country: string; region: string; mapNodeId: string}
    > = {
      Government: {
        ip: '198.51.100.24',
        city: 'New Delhi',
        country: 'India',
        region: 'South Asia',
        mapNodeId: 'NODE-GOV-IN',
      },
      Banking: {
        ip: '198.51.100.112',
        city: 'Zurich',
        country: 'Switzerland',
        region: 'Western Europe',
        mapNodeId: 'NODE-BNK-CH',
      },
      Healthcare: {
        ip: '198.51.100.64',
        city: 'Boston',
        country: 'United States',
        region: 'North America',
        mapNodeId: 'NODE-HLT-US',
      },
    };

    const origin = originPool[domain];
    const location = `${origin.city}, ${origin.country}`;
    const suspectActor = actor?.trim() || `intruder_${crypto.randomBytes(2).toString('hex')}`;
    const attempted =
      actionAttempted?.trim() ||
      `Unauthorized read & exfiltration probe against decoy "${String(decoy.name)}"`;
    const riskScore = 96;
    const nowFmt = nowFormatted();
    const time12 = nowTime12();
    const time24 = nowTime24();
    const todayDate = nowFmt.slice(0, 10);

    const alertId = `ALT-HP-${Date.now().toString().slice(-4)}`;
    const hitId = `HIT-${Date.now().toString().slice(-5)}`;
    const eventId = `EVT-HP-${Date.now().toString().slice(-4)}`;
    const recommendedAction = `Isolate source IP ${origin.ip}, revoke session for ${suspectActor}, and preserve decoy forensic snapshot.`;

    const xai = buildXaiExplanation({
      domain,
      title: `Honeypot Trap Triggered: ${String(decoy.name)}`,
      description: attempted,
      affectedAsset: String(decoy.decoy_identifier),
      riskScore,
      recommendedAction,
      isHoneypot: true,
      sourceIp: origin.ip,
      location,
    });

    db.prepare(`
      UPDATE honeypot_decoys
      SET status = 'Triggered', hit_count = hit_count + 1, last_triggered_at = ?
      WHERE id = ?
    `).run(nowFmt, id);

    db.prepare(`
      INSERT INTO honeypot_hits (
        id, decoy_id, decoy_name, domain, actor, source_ip, location,
        action_attempted, alert_id, risk_score, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      hitId,
      id,
      String(decoy.name),
      domain,
      suspectActor,
      origin.ip,
      location,
      attempted,
      alertId,
      riskScore,
      nowFmt,
    );

    const maxSortRow = db.prepare('SELECT COALESCE(MAX(sort_order), 1000) as m FROM alerts').get() as {
      m: number;
    };

    db.prepare(`
      INSERT INTO alerts (
        id, timestamp, date, domain, title, description, severity, status,
        source_ip, location, affected_asset, risk_score, recommended_action,
        is_honeypot, xai_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, 'Critical', 'New', ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      alertId,
      time12,
      todayDate,
      domain,
      `Honeypot Trap Triggered: ${String(decoy.name)}`,
      `Actor "${suspectActor}" interacted with decoy resource (${String(decoy.decoy_identifier)}). ${attempted}`,
      origin.ip,
      location,
      String(decoy.decoy_identifier),
      riskScore,
      recommendedAction,
      JSON.stringify(xai),
      maxSortRow.m + 1,
    );

    db.prepare(`
      INSERT INTO live_events (
        id, time, domain, event_type, message, severity, risk_score,
        source_ip, city, country, location, region, map_node_id,
        blocked, is_honeypot, xai_json, created_at_ms
      ) VALUES (?, ?, ?, 'Honeypot Trap', ?, 'Critical', ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)
    `).run(
      eventId,
      time24,
      domain,
      `HONEYPOT ALERT: ${suspectActor} touched ${String(decoy.name)}`,
      riskScore,
      origin.ip,
      origin.city,
      origin.country,
      location,
      origin.region,
      origin.mapNodeId,
      JSON.stringify(xai),
      Date.now(),
    );

    db.prepare(`
      UPDATE map_nodes
      SET threat_type = 'AI Honeypot Tripwire', severity = 'Critical', risk_score = ?,
          source_ip = ?, last_seen = ?, active_threats = active_threats + 1, summary = ?
      WHERE id = ?
    `).run(riskScore, origin.ip, time24, attempted, origin.mapNodeId);

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain,
      category: 'SECURITY_ACTION',
      action: `AI Honeypot triggered on ${String(decoy.name)} -> Alert ${alertId}`,
      resource: String(decoy.decoy_identifier),
      outcome: 'Blocked',
      ipAddress: origin.ip,
      details: `${suspectActor}: ${attempted}`,
    });

    res.status(201).json({
      alert: {
        id: alertId,
        timestamp: time12,
        date: todayDate,
        domain,
        title: `Honeypot Trap Triggered: ${String(decoy.name)}`,
        description: `Actor "${suspectActor}" interacted with decoy resource (${String(decoy.decoy_identifier)}). ${attempted}`,
        severity: 'Critical',
        status: 'New',
        sourceIp: origin.ip,
        location,
        affectedAsset: String(decoy.decoy_identifier),
        riskScore,
        recommendedAction,
        isHoneypot: true,
        xai,
      } satisfies SecurityAlert,
      hit: {
        id: hitId,
        decoyId: id,
        decoyName: String(decoy.name),
        domain,
        actor: suspectActor,
        sourceIp: origin.ip,
        location,
        actionAttempted: attempted,
        alertId,
        riskScore,
        createdAt: nowFmt,
      } satisfies HoneypotHit,
    });
  });

  // --------------------------------------------------------------------------
  // Audit Trail & Activity History (Strictly Role-Scoped)
  // --------------------------------------------------------------------------
  app.get('/api/audit-logs', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {search = '', category = 'All', outcome = 'All', domain = 'All'} = req.query as Record<
      string,
      string
    >;

    const allowedScope = auth.isSuperAdmin
      ? [...auth.allowedDomains, 'System']
      : auth.allowedDomains;
    const placeholders = allowedScope.map(() => '?').join(', ');

    const rows = db
      .prepare(
        `SELECT * FROM audit_logs WHERE domain IN (${placeholders}) ORDER BY created_at_ms DESC LIMIT 200`,
      )
      .all(...allowedScope) as Array<Record<string, unknown>>;

    const q = search.trim().toLowerCase();
    const logs: AuditLogEntry[] = rows
      .map((r) => ({
        id: String(r.id),
        timestamp: String(r.timestamp),
        user: String(r.user),
        userName: String(r.user_name),
        role: String(r.role),
        domain: r.domain as SecurityDomain | 'System',
        category: r.category as AuditCategory,
        action: String(r.action),
        resource: String(r.resource),
        outcome: r.outcome as AuditLogEntry['outcome'],
        ipAddress: String(r.ip_address),
        details: String(r.details),
      }))
      .filter((entry) => {
        if (category !== 'All' && entry.category !== category) return false;
        if (outcome !== 'All' && entry.outcome !== outcome) return false;
        if (auth.isSuperAdmin && domain !== 'All' && entry.domain !== domain) return false;
        if (q) {
          const hay = `${entry.id} ${entry.user} ${entry.userName} ${entry.action} ${entry.resource} ${entry.domain} ${entry.ipAddress} ${entry.details}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    res.json({logs});
  });

  app.post('/api/audit-logs', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {category, action, resource, domain, outcome, details} = req.body as {
      category?: AuditCategory;
      action?: string;
      resource?: string;
      domain?: SecurityDomain | 'System';
      outcome?: 'Success' | 'Blocked' | 'Flagged';
      details?: string;
    };

    if (!action?.trim()) {
      res.status(400).json({error: 'Action description is required'});
      return;
    }

    const effectiveDomain: SecurityDomain | 'System' = auth.isSuperAdmin
      ? domain ?? 'System'
      : auth.allowedDomains[0];

    const id = recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: effectiveDomain,
      category: category ?? 'DATA_ACCESS',
      action: action.trim(),
      resource: resource?.trim() || `${effectiveDomain} Module`,
      outcome: outcome ?? 'Success',
      ipAddress: clientIp(req),
      details: details?.trim() || action.trim(),
    });

    res.status(201).json({id});
  });

  // --------------------------------------------------------------------------
  // AI Copilot Chat (Backed by Live DB Alerts + XAI)
  // --------------------------------------------------------------------------
  app.post('/api/copilot/chat', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {prompt} = req.body as {prompt?: string};
    if (!prompt?.trim()) {
      res.status(400).json({error: 'Prompt is required'});
      return;
    }

    const baseReply = generateMockCopilotReply(prompt, auth.allowedDomains);

    // Enrich with live DB XAI alerts from allowed domains
    const placeholders = auth.allowedDomains.map(() => '?').join(', ');
    const topAlertRows = db
      .prepare(
        `SELECT * FROM alerts WHERE domain IN (${placeholders}) AND status != 'Resolved' ORDER BY risk_score DESC LIMIT 2`,
      )
      .all(...auth.allowedDomains) as Array<Record<string, unknown>>;

    const enrichedHighlights =
      baseReply.highlights?.map((h, i) => {
        const dbMatch = topAlertRows[i];
        return {
          ...h,
          xai: dbMatch
            ? JSON.parse(String(dbMatch.xai_json))
            : buildXaiExplanation({
                domain: h.domain,
                title: h.title,
                description: h.detail,
                affectedAsset: `${h.domain} Core Node`,
                riskScore: h.riskScore,
                recommendedAction: 'Verify session integrity and review recent audit trail.',
              }),
        };
      }) ?? [];

    recordAudit({
      user: auth.email,
      userName: auth.name,
      role: ROLES[auth.role].label,
      domain: auth.isSuperAdmin ? 'System' : auth.allowedDomains[0],
      category: 'DATA_ACCESS',
      action: `Queried AI Copilot: "${prompt.trim().slice(0, 60)}"`,
      resource: 'Explainable AI Copilot',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `Returned ${enrichedHighlights.length} XAI-annotated findings`,
    });

    res.json({
      ...baseReply,
      highlights: enrichedHighlights,
    });
  });

  // --------------------------------------------------------------------------
  // User Settings Persistence
  // --------------------------------------------------------------------------
  app.get('/api/settings', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const row = db
      .prepare('SELECT settings_json FROM user_settings WHERE user_id = ?')
      .get(auth.id) as {settings_json: string} | undefined;

    if (row) {
      res.json({settings: JSON.parse(row.settings_json)});
      return;
    }

    res.json({
      settings: {
        ...DEFAULT_SETTINGS,
        profile: {
          ...DEFAULT_SETTINGS.profile,
          fullName: auth.name,
          email: auth.email,
          department: auth.department,
        },
        security: {
          ...DEFAULT_SETTINGS.security,
          twoFactorEnabled: auth.mfaEnabled,
        },
      },
    });
  });

  app.put('/api/settings', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.authUser!;
    const {settings, section} = req.body as {
      settings?: UserSettingsState;
      section?: string;
    };

    if (!settings) {
      res.status(400).json({error: 'Settings payload required'});
      return;
    }

    db.prepare(`
      INSERT INTO user_settings (user_id, settings_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at
    `).run(auth.id, JSON.stringify(settings), new Date().toISOString());

    db.prepare(
      'UPDATE users SET name = ?, department = ?, mfa_enabled = ? WHERE id = ?',
    ).run(
      settings.profile.fullName,
      settings.profile.department,
      settings.security.twoFactorEnabled ? 1 : 0,
      auth.id,
    );

    recordAudit({
      user: auth.email,
      userName: settings.profile.fullName,
      role: ROLES[auth.role].label,
      domain: auth.isSuperAdmin ? 'System' : auth.allowedDomains[0],
      category: 'MODIFICATION',
      action: `Updated ${section ?? 'account'} settings`,
      resource: 'User Preferences & Policy',
      outcome: 'Success',
      ipAddress: clientIp(req),
      details: `MFA=${settings.security.twoFactorEnabled ? 'Enabled' : 'Disabled'}`,
    });

    res.json({settings});
  });

  return app;
}
