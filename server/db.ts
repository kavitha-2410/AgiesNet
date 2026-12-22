import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import {
  AUDIT_LOGS,
  DEFAULT_SETTINGS,
  INITIAL_ALERTS,
  INITIAL_LIVE_EVENTS,
  ROLES,
  THREAT_MAP_NODES,
} from '../src/data/mockData.ts';
import type {UserRole} from '../src/types/cyber.ts';
import {buildXaiExplanation} from './xaiEngine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function hashPassword(password: string, salt?: string): string {
  const usedSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function makeKeyHandle(role: UserRole, idSuffix?: string): string {
  const prefix =
    role === 'super_admin'
      ? 'ADM'
      : role === 'government_officer'
        ? 'GOV'
        : role === 'banking_analyst'
          ? 'BNK'
          : 'HLT';
  return `CS-AUTH-${prefix}-${idSuffix ?? '2026'}`;
}

export function createDatabase(dbPath?: string): DatabaseSync {
  const targetPath =
    dbPath ?? process.env.CYBERSHIELD_DB_PATH ?? path.join(__dirname, 'cybershield.db');

  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), {recursive: true});
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      mfa_enabled INTEGER NOT NULL DEFAULT 1,
      authenticator_name TEXT NOT NULL DEFAULT 'CyberShield Hardware / Passkey Authenticator',
      key_handle TEXT NOT NULL DEFAULT 'CS-AUTH-2026',
      security_pin_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    DROP TABLE IF EXISTS mfa_challenges;

    CREATE TABLE IF NOT EXISTS authenticator_challenges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      nonce TEXT NOT NULL,
      key_handle TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      date TEXT NOT NULL,
      domain TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL,
      source_ip TEXT NOT NULL,
      location TEXT NOT NULL,
      affected_asset TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      recommended_action TEXT NOT NULL,
      is_honeypot INTEGER NOT NULL DEFAULT 0,
      xai_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS live_events (
      id TEXT PRIMARY KEY,
      time TEXT NOT NULL,
      domain TEXT NOT NULL,
      event_type TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      source_ip TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      location TEXT NOT NULL,
      region TEXT NOT NULL,
      map_node_id TEXT NOT NULL,
      blocked INTEGER NOT NULL DEFAULT 1,
      is_honeypot INTEGER NOT NULL DEFAULT 0,
      xai_json TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS map_nodes (
      id TEXT PRIMARY KEY,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      target_domain TEXT NOT NULL,
      threat_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      active_threats INTEGER NOT NULL,
      source_ip TEXT NOT NULL,
      last_seen TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS honeypot_decoys (
      id TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      name TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      decoy_identifier TEXT NOT NULL,
      classification TEXT NOT NULL,
      bait_value TEXT NOT NULL,
      status TEXT NOT NULL,
      hit_count INTEGER NOT NULL DEFAULT 0,
      last_triggered_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS honeypot_hits (
      id TEXT PRIMARY KEY,
      decoy_id TEXT NOT NULL,
      decoy_name TEXT NOT NULL,
      domain TEXT NOT NULL,
      actor TEXT NOT NULL,
      source_ip TEXT NOT NULL,
      location TEXT NOT NULL,
      action_attempted TEXT NOT NULL,
      alert_id TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      user TEXT NOT NULL,
      user_name TEXT NOT NULL,
      role TEXT NOT NULL,
      domain TEXT NOT NULL,
      category TEXT NOT NULL,
      action TEXT NOT NULL,
      resource TEXT NOT NULL,
      outcome TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      settings_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  migrateUsersTable(db);
  seedDatabase(db);
  return db;
}

function migrateUsersTable(db: DatabaseSync): void {
  const cols = db.prepare('PRAGMA table_info(users)').all() as Array<{name: string}>;
  const existingNames = new Set(cols.map((c) => c.name));
  const defaultPinHash = hashPassword('2026');

  if (!existingNames.has('authenticator_name')) {
    db.exec(
      "ALTER TABLE users ADD COLUMN authenticator_name TEXT NOT NULL DEFAULT 'CyberShield Passkey Authenticator'",
    );
  }
  if (!existingNames.has('key_handle')) {
    db.exec("ALTER TABLE users ADD COLUMN key_handle TEXT NOT NULL DEFAULT 'CS-AUTH-2026'");
  }
  if (!existingNames.has('security_pin_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN security_pin_hash TEXT NOT NULL DEFAULT ''");
  }

  // Ensure any pre-existing seeded users without a security_pin_hash get the default pin hash
  const rows = db
    .prepare('SELECT id, role, key_handle, security_pin_hash FROM users')
    .all() as Array<{id: string; role: UserRole; key_handle: string; security_pin_hash: string}>;

  for (const row of rows) {
    if (!row.security_pin_hash) {
      db.prepare('UPDATE users SET security_pin_hash = ?, key_handle = ? WHERE id = ?').run(
        defaultPinHash,
        makeKeyHandle(row.role),
        row.id,
      );
    }
  }
}

function seedDatabase(db: DatabaseSync): void {
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as {c: number}).c;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (
        id, name, email, password_hash, role, department, mfa_enabled,
        authenticator_name, key_handle, security_pin_hash, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    const defaultPassHash = hashPassword('CyberShield@2026');
    const defaultPinHash = hashPassword('2026');

    (Object.keys(ROLES) as UserRole[]).forEach((roleKey) => {
      const roleDef = ROLES[roleKey];
      const dept =
        roleKey === 'super_admin'
          ? 'Global SOC Command'
          : `${roleDef.allowedDomains[0]} Cyber Defense`;
      insertUser.run(
        `usr-${roleKey}`,
        roleDef.defaultName,
        roleDef.defaultEmail,
        defaultPassHash,
        roleKey,
        dept,
        `${roleDef.shortLabel} Passkey / Security Key`,
        makeKeyHandle(roleKey),
        defaultPinHash,
        now,
      );
    });
  }

  const alertCount = (db.prepare('SELECT COUNT(*) as c FROM alerts').get() as {c: number}).c;
  if (alertCount === 0) {
    const insertAlert = db.prepare(`
      INSERT INTO alerts (
        id, timestamp, date, domain, title, description, severity, status,
        source_ip, location, affected_asset, risk_score, recommended_action,
        is_honeypot, xai_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    INITIAL_ALERTS.forEach((a, idx) => {
      const xai = buildXaiExplanation({
        domain: a.domain,
        title: a.title,
        description: a.description,
        affectedAsset: a.affectedAsset,
        riskScore: a.riskScore,
        recommendedAction: a.recommendedAction,
        sourceIp: a.sourceIp,
        location: a.location,
      });
      insertAlert.run(
        a.id,
        a.timestamp,
        a.date,
        a.domain,
        a.title,
        a.description,
        a.severity,
        a.status,
        a.sourceIp,
        a.location,
        a.affectedAsset,
        a.riskScore,
        a.recommendedAction,
        0,
        JSON.stringify(xai),
        1000 - idx,
      );
    });
  }

  const eventCount = (db.prepare('SELECT COUNT(*) as c FROM live_events').get() as {c: number}).c;
  if (eventCount === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO live_events (
        id, time, domain, event_type, message, severity, risk_score,
        source_ip, city, country, location, region, map_node_id,
        blocked, is_honeypot, xai_json, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const baseMs = Date.now();
    INITIAL_LIVE_EVENTS.forEach((ev, idx) => {
      const xai = buildXaiExplanation({
        domain: ev.domain,
        title: ev.eventType,
        description: ev.message,
        affectedAsset: `${ev.domain} Edge Gateway`,
        riskScore: ev.riskScore,
        recommendedAction: ev.blocked
          ? 'Session automatically blocked; maintain IP block rule.'
          : 'Escalate to domain SOC analyst for immediate review.',
        sourceIp: ev.sourceIp,
        location: ev.location,
      });
      insertEvent.run(
        ev.id,
        ev.time,
        ev.domain,
        ev.eventType,
        ev.message,
        ev.severity,
        ev.riskScore,
        ev.sourceIp,
        ev.city,
        ev.country,
        ev.location,
        ev.region,
        ev.mapNodeId,
        ev.blocked ? 1 : 0,
        0,
        JSON.stringify(xai),
        baseMs - idx * 60000,
      );
    });
  }

  const nodeCount = (db.prepare('SELECT COUNT(*) as c FROM map_nodes').get() as {c: number}).c;
  if (nodeCount === 0) {
    const insertNode = db.prepare(`
      INSERT INTO map_nodes (
        id, region, city, country, x, y, target_domain, threat_type,
        severity, risk_score, active_threats, source_ip, last_seen, summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    THREAT_MAP_NODES.forEach((n) => {
      insertNode.run(
        n.id,
        n.region,
        n.city,
        n.country,
        n.x,
        n.y,
        n.targetDomain,
        n.threatType,
        n.severity,
        n.riskScore,
        n.activeThreats,
        n.sourceIp,
        n.lastSeen,
        n.summary,
      );
    });
  }

  const decoyCount = (db.prepare('SELECT COUNT(*) as c FROM honeypot_decoys').get() as {c: number}).c;
  if (decoyCount === 0) {
    const insertDecoy = db.prepare(`
      INSERT INTO honeypot_decoys (
        id, domain, name, resource_type, decoy_identifier, classification,
        bait_value, status, hit_count, last_triggered_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    const seedDecoys = [
      {
        id: 'HP-GOV-01',
        domain: 'Government',
        name: 'Decoy Land Parcel #LR-000-DECOY',
        resourceType: 'Fake Land Deed Record',
        decoyIdentifier: '/registry/parcels/LR-000-DECOY',
        classification: 'Top Secret Bait',
        baitValue: 'Synthetic high-value urban parcel ownership deed',
        status: 'Triggered',
        hitCount: 2,
        lastTriggeredAt: '2026-12-22 10:15:00',
      },
      {
        id: 'HP-GOV-02',
        domain: 'Government',
        name: 'National Exam Master Key Vault (Decoy)',
        resourceType: 'Fake Exam Archive',
        decoyIdentifier: '/exam-vault/2026/master-set-decoy.enc',
        classification: 'Restricted Trap',
        baitValue: 'Zero-value encrypted question bank honeypot',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
      {
        id: 'HP-GOV-03',
        domain: 'Government',
        name: 'Ministry Admin Token Table',
        resourceType: 'Decoy Credential Store',
        decoyIdentifier: 'db.gov_admin_tokens_shadow',
        classification: 'Canary Token',
        baitValue: 'Watermarked OAuth service token trap',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
      {
        id: 'HP-BNK-01',
        domain: 'Banking',
        name: 'Dummy Treasury Acct #9990-TRAP',
        resourceType: 'Fake Treasury Account',
        decoyIdentifier: 'SWIFT-DECOY-9990-001',
        classification: 'High-Value Bait',
        baitValue: 'Synthetic $2.5M liquidity reserve ledger',
        status: 'Triggered',
        hitCount: 1,
        lastTriggeredAt: '2026-12-22 10:28:14',
      },
      {
        id: 'HP-BNK-02',
        domain: 'Banking',
        name: 'Legacy SWIFT Settlement API v1',
        resourceType: 'Decoy Payment Endpoint',
        decoyIdentifier: '/api/v1/internal/swift-override',
        classification: 'API Honeypot',
        baitValue: 'Unadvertised shadow wire-approval endpoint',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
      {
        id: 'HP-BNK-03',
        domain: 'Banking',
        name: 'Executive Vault Passkey File',
        resourceType: 'Canary Key File',
        decoyIdentifier: 'vault_root_recovery_canary.pem',
        classification: 'Canary Token',
        baitValue: 'Monitored cryptographic key bait',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
      {
        id: 'HP-HLT-01',
        domain: 'Healthcare',
        name: 'Synthetic VIP Patient EHR #PHI-000-TRAP',
        resourceType: 'Fake Patient Record',
        decoyIdentifier: 'ehr_patient_vip_000_decoy',
        classification: 'HIPAA Canary',
        baitValue: 'Fictional executive patient medical profile',
        status: 'Triggered',
        hitCount: 1,
        lastTriggeredAt: '2026-12-22 10:32:45',
      },
      {
        id: 'HP-HLT-02',
        domain: 'Healthcare',
        name: 'Unencrypted Lab Report Batch (Decoy)',
        resourceType: 'Fake Bulk Export',
        decoyIdentifier: '/fhir/exports/bulk_lab_2026_decoy.zip',
        classification: 'Exfiltration Trap',
        baitValue: 'Watermarked synthetic diagnostic PDFs',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
      {
        id: 'HP-HLT-03',
        domain: 'Healthcare',
        name: 'Shadow HL7 FHIR Admin Gateway',
        resourceType: 'Decoy Clinical API',
        decoyIdentifier: '/fhir/v0/admin/dump-records',
        classification: 'API Honeypot',
        baitValue: 'Disabled legacy clinical dump endpoint',
        status: 'Active',
        hitCount: 0,
        lastTriggeredAt: null,
      },
    ];

    seedDecoys.forEach((d) => {
      insertDecoy.run(
        d.id,
        d.domain,
        d.name,
        d.resourceType,
        d.decoyIdentifier,
        d.classification,
        d.baitValue,
        d.status,
        d.hitCount,
        d.lastTriggeredAt,
        now,
      );
    });

    const insertHit = db.prepare(`
      INSERT INTO honeypot_hits (
        id, decoy_id, decoy_name, domain, actor, source_ip, location,
        action_attempted, alert_id, risk_score, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertHit.run(
      'HIT-101',
      'HP-GOV-01',
      'Decoy Land Parcel #LR-000-DECOY',
      'Government',
      'unverified_clerk_bot',
      '198.51.100.24',
      'New Delhi, India',
      'Attempted unauthorized deed read on decoy parcel',
      'ALT-GOV-9039',
      95,
      '2026-12-22 10:15:00',
    );
    insertHit.run(
      'HIT-102',
      'HP-BNK-01',
      'Dummy Treasury Acct #9990-TRAP',
      'Banking',
      'recon_scanner_eu',
      '203.0.113.77',
      'Frankfurt, Germany',
      'Probed dummy treasury ledger balance endpoint',
      'ALT-BNK-9040',
      96,
      '2026-12-22 10:28:14',
    );
    insertHit.run(
      'HIT-103',
      'HP-HLT-01',
      'Synthetic VIP Patient EHR #PHI-000-TRAP',
      'Healthcare',
      'temp_nurse_acct_12',
      '198.51.100.64',
      'Boston, United States',
      'Opened watermarked VIP patient decoy EHR file',
      'ALT-HLT-9041',
      97,
      '2026-12-22 10:32:45',
    );
  }

  const auditCount = (db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as {c: number}).c;
  if (auditCount === 0) {
    const insertAudit = db.prepare(`
      INSERT INTO audit_logs (
        id, timestamp, user, user_name, role, domain, category,
        action, resource, outcome, ip_address, details, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const baseMs = Date.now();
    AUDIT_LOGS.forEach((log, idx) => {
      const category = log.action.toLowerCase().includes('snapshot')
        ? 'DOWNLOAD'
        : log.action.toLowerCase().includes('updated')
          ? 'MODIFICATION'
          : 'SECURITY_ACTION';
      insertAudit.run(
        log.id,
        log.timestamp,
        log.user,
        log.role,
        log.role,
        log.domain,
        category,
        log.action,
        log.domain === 'System' ? 'Global Policy Engine' : `${log.domain} Vault`,
        log.outcome,
        log.ipAddress,
        `${log.action} (${log.outcome})`,
        baseMs - idx * 120000,
      );
    });
  }

  const settingsCount = (db.prepare('SELECT COUNT(*) as c FROM user_settings').get() as {c: number}).c;
  if (settingsCount === 0) {
    const insertSettings = db.prepare(`
      INSERT INTO user_settings (user_id, settings_json, updated_at) VALUES (?, ?, ?)
    `);
    const now = new Date().toISOString();
    (Object.keys(ROLES) as UserRole[]).forEach((roleKey) => {
      const r = ROLES[roleKey];
      const merged = {
        ...DEFAULT_SETTINGS,
        profile: {
          ...DEFAULT_SETTINGS.profile,
          fullName: r.defaultName,
          email: r.defaultEmail,
          department:
            roleKey === 'super_admin'
              ? 'Global SOC Command'
              : `${r.allowedDomains[0]} Cyber Defense`,
        },
      };
      insertSettings.run(`usr-${roleKey}`, JSON.stringify(merged), now);
    });
  }
}
