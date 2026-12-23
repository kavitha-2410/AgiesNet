import type {
  AuditCategory,
  AuditLogEntry,
  HoneypotDecoy,
  HoneypotHit,
  SecurityAlert,
  SecurityDomain,
} from '../types/cyber';

const DEMO_AUDIT_KEY = 'cybershield_demo_audit_logs';
const DEMO_DECOYS_KEY = 'cybershield_demo_honeypot_decoys';
const DEMO_HITS_KEY = 'cybershield_demo_honeypot_hits';

function formatNow(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-SYS-612',
    timestamp: '2026-12-22 11:48:20',
    user: 'admin@cybershield.ai',
    userName: 'Admin User',
    role: 'Super Admin',
    domain: 'System',
    category: 'AUTH',
    action: 'Super Admin signed in via role-based authentication',
    resource: 'CyberShield Auth Gateway',
    outcome: 'Success',
    ipAddress: '10.14.22.8',
    details: 'Authenticated session started with full visibility across Government, Banking, and Healthcare.',
  },
  {
    id: 'AUD-BNK-611',
    timestamp: '2026-12-22 11:42:05',
    user: 'banking.analyst@cybershield.ai',
    userName: 'Priya Nair',
    role: 'Banking Security Analyst',
    domain: 'Banking',
    category: 'SECURITY_ACTION',
    action: 'Placed emergency hold on SWIFT wire #TX-8910 ($142,000)',
    resource: 'SWIFT Settlement Engine',
    outcome: 'Flagged',
    ipAddress: '198.51.100.112',
    details: 'Anomalous offshore wire transfer paused for secondary fraud analyst verification.',
  },
  {
    id: 'AUD-HLT-610',
    timestamp: '2026-12-22 11:36:49',
    user: 'health.officer@cybershield.ai',
    userName: 'Dr. Elena Ross',
    role: 'Healthcare Security Officer',
    domain: 'Healthcare',
    category: 'SECURITY_ACTION',
    action: 'Quarantined bulk diagnostic report export session #441',
    resource: 'EHR-Cluster-02 / Bulk Export',
    outcome: 'Blocked',
    ipAddress: '203.0.113.19',
    details: 'Automated DLP blocked queued download of 420 patient PDF reports within 90 seconds.',
  },
  {
    id: 'AUD-GOV-609',
    timestamp: '2026-12-22 11:29:14',
    user: 'gov.officer@cybershield.ai',
    userName: 'Arjun Mehta',
    role: 'Government Security Officer',
    domain: 'Government',
    category: 'SECURITY_ACTION',
    action: 'Locked Exam Vault Set-B mirror access',
    resource: '/exam-vault/2026/set-b',
    outcome: 'Blocked',
    ipAddress: '203.0.113.88',
    details: 'Blocked unauthorized download probe against Civil Services examination archive.',
  },
  {
    id: 'AUD-BNK-608',
    timestamp: '2026-12-22 11:20:33',
    user: 'banking.analyst@cybershield.ai',
    userName: 'Priya Nair',
    role: 'Banking Security Analyst',
    domain: 'Banking',
    category: 'DOWNLOAD',
    action: 'Exported Banking Threat Analytics PDF (Last 30 Days)',
    resource: 'Banking Compliance Report',
    outcome: 'Success',
    ipAddress: '10.18.4.41',
    details: 'Generated compliance summary covering high-risk wire alerts and login anomalies.',
  },
  {
    id: 'AUD-GOV-607',
    timestamp: '2026-12-22 11:11:02',
    user: 'gov.officer@cybershield.ai',
    userName: 'Arjun Mehta',
    role: 'Government Security Officer',
    domain: 'Government',
    category: 'DATA_ACCESS',
    action: 'Verified Land Parcel #LR-98214 ledger checksum',
    resource: 'National Land Registry DB',
    outcome: 'Success',
    ipAddress: '198.51.100.24',
    details: 'Cryptographic integrity hash matched baseline; zero unauthorized mutation detected.',
  },
  {
    id: 'AUD-SYS-606',
    timestamp: '2026-12-22 10:58:17',
    user: 'admin@cybershield.ai',
    userName: 'Admin User',
    role: 'Super Admin',
    domain: 'System',
    category: 'MODIFICATION',
    action: 'Updated AI anomaly detection sensitivity to 78%',
    resource: 'Global Policy Engine',
    outcome: 'Success',
    ipAddress: '10.14.22.8',
    details: 'Auto-quarantine enabled for sessions exceeding risk score 85/100.',
  },
  {
    id: 'AUD-HLT-605',
    timestamp: '2026-12-22 10:47:26',
    user: 'temp_nurse_acct_12',
    userName: 'Temp Nurse Account #12',
    role: 'Clinical Staff',
    domain: 'Healthcare',
    category: 'DATA_ACCESS',
    action: 'Attempted unauthorized read on VIP Patient EHR #PHI-000-TRAP',
    resource: 'ehr_patient_vip_000_decoy',
    outcome: 'Blocked',
    ipAddress: '198.51.100.64',
    details: 'AI Honeypot canary record triggered instant Critical Alert ALT-HLT-9041.',
  },
  {
    id: 'AUD-BNK-604',
    timestamp: '2026-12-22 10:34:51',
    user: 'recon_scanner_eu',
    userName: 'External Scanner (Frankfurt)',
    role: 'Unauthenticated Actor',
    domain: 'Banking',
    category: 'SECURITY_ACTION',
    action: 'Probed dummy treasury ledger #9990-TRAP',
    resource: 'SWIFT-DECOY-9990-001',
    outcome: 'Blocked',
    ipAddress: '203.0.113.77',
    details: 'Honeypot trap absorbed reconnaissance attempt and blacklisted source ASN subnet.',
  },
  {
    id: 'AUD-GOV-603',
    timestamp: '2026-12-22 10:21:10',
    user: 'gov.officer@cybershield.ai',
    userName: 'Arjun Mehta',
    role: 'Government Security Officer',
    domain: 'Government',
    category: 'DOWNLOAD',
    action: 'Exported Government Audit Trail CSV (18 records)',
    resource: 'Audit Trail Archive',
    outcome: 'Success',
    ipAddress: '10.12.9.14',
    details: 'Downloaded monthly compliance snapshot for ministry security review.',
  },
  {
    id: 'AUD-HLT-602',
    timestamp: '2026-12-22 10:08:42',
    user: 'phi_dlp_guard',
    userName: 'PHI DLP Automation',
    role: 'Automated Policy',
    domain: 'Healthcare',
    category: 'MODIFICATION',
    action: 'Rotated legacy HL7 FHIR proxy token',
    resource: 'Clinical API Gateway',
    outcome: 'Success',
    ipAddress: '192.0.2.210',
    details: 'Scheduled 24-hour credential rotation completed across 4 hospital nodes.',
  },
  {
    id: 'AUD-SYS-601',
    timestamp: '2026-12-22 09:54:05',
    user: 'banking.analyst@cybershield.ai',
    userName: 'Priya Nair',
    role: 'Banking Security Analyst',
    domain: 'Banking',
    category: 'AUTH',
    action: 'Failed login attempt blocked (role mismatch)',
    resource: 'CyberShield Auth Gateway',
    outcome: 'Blocked',
    ipAddress: '192.0.2.154',
    details: 'Attempted Super Admin role login with Banking Analyst account.',
  },
];

export const DEMO_HONEYPOT_DECOYS: HoneypotDecoy[] = [
  {
    id: 'HP-GOV-01',
    domain: 'Government',
    name: 'Decoy Land Parcel #LR-000-DECOY',
    resourceType: 'Fake Land Deed Record',
    decoyIdentifier: '/registry/parcels/LR-000-DECOY',
    classification: 'Top Secret Bait',
    baitValue: 'Synthetic high-value urban parcel ownership deed monitored for insider edits.',
    status: 'Triggered',
    hitCount: 2,
    lastTriggeredAt: '2026-12-22 10:15:00',
    createdAt: '2026-12-10T08:00:00Z',
  },
  {
    id: 'HP-GOV-02',
    domain: 'Government',
    name: 'National Exam Master Key Vault (Decoy)',
    resourceType: 'Fake Exam Archive',
    decoyIdentifier: '/exam-vault/2026/master-set-decoy.enc',
    classification: 'Restricted Trap',
    baitValue: 'Zero-value encrypted question bank honeypot alerting on unauthorized reads.',
    status: 'Active',
    hitCount: 0,
    lastTriggeredAt: null,
    createdAt: '2026-12-12T10:30:00Z',
  },
  {
    id: 'HP-GOV-03',
    domain: 'Government',
    name: 'Ministry Admin Token Table',
    resourceType: 'Decoy Credential Store',
    decoyIdentifier: 'db.gov_admin_tokens_shadow',
    classification: 'Canary Token',
    baitValue: 'Watermarked OAuth service token trap catching lateral SQL movement.',
    status: 'Active',
    hitCount: 1,
    lastTriggeredAt: '2026-12-21 18:42:10',
    createdAt: '2026-12-14T12:15:00Z',
  },
  {
    id: 'HP-BNK-01',
    domain: 'Banking',
    name: 'Dummy Treasury Acct #9990-TRAP',
    resourceType: 'Fake Treasury Account',
    decoyIdentifier: 'SWIFT-DECOY-9990-001',
    classification: 'High-Value Bait',
    baitValue: 'Synthetic $2.5M liquidity reserve ledger that alerts on balance probing.',
    status: 'Triggered',
    hitCount: 3,
    lastTriggeredAt: '2026-12-22 10:28:14',
    createdAt: '2026-12-09T09:00:00Z',
  },
  {
    id: 'HP-BNK-02',
    domain: 'Banking',
    name: 'Legacy SWIFT Settlement API v1',
    resourceType: 'Decoy Payment Endpoint',
    decoyIdentifier: '/api/v1/internal/swift-override',
    classification: 'API Honeypot',
    baitValue: 'Unadvertised shadow wire-approval endpoint designed to catch bots.',
    status: 'Active',
    hitCount: 1,
    lastTriggeredAt: '2026-12-21 22:19:03',
    createdAt: '2026-12-11T15:00:00Z',
  },
  {
    id: 'HP-BNK-03',
    domain: 'Banking',
    name: 'Executive Vault Passkey File',
    resourceType: 'Canary Key File',
    decoyIdentifier: 'vault_root_recovery_canary.pem',
    classification: 'Canary Token',
    baitValue: 'Monitored cryptographic recovery key placed inside isolated staging share.',
    status: 'Active',
    hitCount: 0,
    lastTriggeredAt: null,
    createdAt: '2026-12-15T07:45:00Z',
  },
  {
    id: 'HP-HLT-01',
    domain: 'Healthcare',
    name: 'Synthetic VIP Patient EHR #PHI-000-TRAP',
    resourceType: 'Fake Patient Record',
    decoyIdentifier: 'ehr_patient_vip_000_decoy',
    classification: 'HIPAA Canary',
    baitValue: 'Fictional executive patient profile detecting snooping and bulk scrapers.',
    status: 'Triggered',
    hitCount: 2,
    lastTriggeredAt: '2026-12-22 10:32:45',
    createdAt: '2026-12-08T11:20:00Z',
  },
  {
    id: 'HP-HLT-02',
    domain: 'Healthcare',
    name: 'Unencrypted Lab Report Batch (Decoy)',
    resourceType: 'Fake Bulk Export',
    decoyIdentifier: '/fhir/exports/bulk_lab_2026_decoy.zip',
    classification: 'Exfiltration Trap',
    baitValue: 'Watermarked synthetic diagnostic PDFs tracing unauthorized exfiltration.',
    status: 'Active',
    hitCount: 0,
    lastTriggeredAt: null,
    createdAt: '2026-12-13T16:10:00Z',
  },
  {
    id: 'HP-HLT-03',
    domain: 'Healthcare',
    name: 'Shadow HL7 FHIR Admin Gateway',
    resourceType: 'Decoy Clinical API',
    decoyIdentifier: '/fhir/v0/admin/dump-records',
    classification: 'API Honeypot',
    baitValue: 'Disabled legacy clinical dump endpoint monitoring credential abuse.',
    status: 'Active',
    hitCount: 1,
    lastTriggeredAt: '2026-12-21 19:05:52',
    createdAt: '2026-12-16T13:00:00Z',
  },
];

export const DEMO_HONEYPOT_HITS: HoneypotHit[] = [
  {
    id: 'HIT-105',
    decoyId: 'HP-HLT-01',
    decoyName: 'Synthetic VIP Patient EHR #PHI-000-TRAP',
    domain: 'Healthcare',
    actor: 'temp_nurse_acct_12',
    sourceIp: '198.51.100.64',
    location: 'Boston, United States',
    actionAttempted: 'Opened watermarked VIP patient decoy EHR file',
    alertId: 'ALT-HLT-9041',
    riskScore: 97,
    createdAt: '2026-12-22 10:32:45',
  },
  {
    id: 'HIT-104',
    decoyId: 'HP-BNK-01',
    decoyName: 'Dummy Treasury Acct #9990-TRAP',
    domain: 'Banking',
    actor: 'recon_scanner_eu',
    sourceIp: '203.0.113.77',
    location: 'Frankfurt, Germany',
    actionAttempted: 'Probed dummy treasury ledger balance endpoint',
    alertId: 'ALT-BNK-9040',
    riskScore: 96,
    createdAt: '2026-12-22 10:28:14',
  },
  {
    id: 'HIT-103',
    decoyId: 'HP-GOV-01',
    decoyName: 'Decoy Land Parcel #LR-000-DECOY',
    domain: 'Government',
    actor: 'unverified_clerk_bot',
    sourceIp: '198.51.100.24',
    location: 'New Delhi, India',
    actionAttempted: 'Attempted unauthorized deed read on decoy parcel',
    alertId: 'ALT-GOV-9039',
    riskScore: 95,
    createdAt: '2026-12-22 10:15:00',
  },
  {
    id: 'HIT-102',
    decoyId: 'HP-BNK-02',
    decoyName: 'Legacy SWIFT Settlement API v1',
    domain: 'Banking',
    actor: 'automated_curl_probe',
    sourceIp: '192.0.2.154',
    location: 'Amsterdam, Netherlands',
    actionAttempted: 'POST request with forged service token to shadow override API',
    alertId: 'ALT-BNK-9034',
    riskScore: 93,
    createdAt: '2026-12-21 22:19:03',
  },
  {
    id: 'HIT-101',
    decoyId: 'HP-GOV-03',
    decoyName: 'Ministry Admin Token Table',
    domain: 'Government',
    actor: 'svc_backup_orphan',
    sourceIp: '192.0.2.45',
    location: 'Singapore',
    actionAttempted: 'SELECT query hit canary token table from staging subnet',
    alertId: 'ALT-GOV-9031',
    riskScore: 91,
    createdAt: '2026-12-21 18:42:10',
  },
];

export function loadDemoAuditLogs(): AuditLogEntry[] {
  try {
    const raw = window.localStorage.getItem(DEMO_AUDIT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuditLogEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return DEMO_AUDIT_LOGS;
}

export function appendDemoAuditLog(params: {
  user: string;
  userName?: string;
  role: string;
  domain: SecurityDomain | 'System';
  category: AuditCategory;
  action: string;
  resource?: string;
  outcome?: 'Success' | 'Blocked' | 'Flagged';
  ipAddress?: string;
  details?: string;
}): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: `AUD-DEMO-${Math.floor(100 + Math.random() * 899)}`,
    timestamp: formatNow(),
    user: params.user,
    userName: params.userName ?? params.user,
    role: params.role,
    domain: params.domain,
    category: params.category,
    action: params.action,
    resource: params.resource ?? 'CyberShield Demo Console',
    outcome: params.outcome ?? 'Success',
    ipAddress: params.ipAddress ?? '127.0.0.1',
    details: params.details ?? params.action,
  };
  const updated = [entry, ...loadDemoAuditLogs()].slice(0, 100);
  try {
    window.localStorage.setItem(DEMO_AUDIT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
  return entry;
}

export function loadDemoHoneypots(): {decoys: HoneypotDecoy[]; hits: HoneypotHit[]} {
  try {
    const dRaw = window.localStorage.getItem(DEMO_DECOYS_KEY);
    const hRaw = window.localStorage.getItem(DEMO_HITS_KEY);
    const decoys = dRaw ? (JSON.parse(dRaw) as HoneypotDecoy[]) : DEMO_HONEYPOT_DECOYS;
    const hits = hRaw ? (JSON.parse(hRaw) as HoneypotHit[]) : DEMO_HONEYPOT_HITS;
    if (Array.isArray(decoys) && Array.isArray(hits)) {
      return {decoys, hits};
    }
  } catch {
    // Ignore storage error
  }
  return {decoys: DEMO_HONEYPOT_DECOYS, hits: DEMO_HONEYPOT_HITS};
}

export function saveDemoHoneypots(decoys: HoneypotDecoy[], hits: HoneypotHit[]): void {
  try {
    window.localStorage.setItem(DEMO_DECOYS_KEY, JSON.stringify(decoys));
    window.localStorage.setItem(DEMO_HITS_KEY, JSON.stringify(hits));
  } catch {
    // Ignore storage error
  }
}

export function buildDemoHoneypotTrigger(decoy: HoneypotDecoy): {
  alert: SecurityAlert;
  hit: HoneypotHit;
  timestamp: string;
} {
  const timestamp = formatNow();
  const suffix = Math.floor(1000 + Math.random() * 8999);
  const alertId = `ALT-${decoy.domain.slice(0, 3).toUpperCase()}-${suffix}`;
  const sourceIp =
    decoy.domain === 'Banking'
      ? '203.0.113.142'
      : decoy.domain === 'Healthcare'
        ? '198.51.100.188'
        : '192.0.2.94';
  const location =
    decoy.domain === 'Banking'
      ? 'Frankfurt, Germany'
      : decoy.domain === 'Healthcare'
        ? 'Boston, United States'
        : 'New Delhi, India';

  const hit: HoneypotHit = {
    id: `HIT-${suffix}`,
    decoyId: decoy.id,
    decoyName: decoy.name,
    domain: decoy.domain,
    actor: `sim_intruder_${decoy.domain.toLowerCase()}`,
    sourceIp,
    location,
    actionAttempted: `Unauthorized read probe on decoy ${decoy.decoyIdentifier}`,
    alertId,
    riskScore: 96,
    createdAt: timestamp,
  };

  const alert: SecurityAlert = {
    id: alertId,
    timestamp: new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'}),
    date: timestamp.slice(0, 10),
    domain: decoy.domain,
    title: `Honeypot Trap Triggered: ${decoy.name}`,
    description: `Zero-trust deception sensor detected unauthorized access to decoy resource ${decoy.decoyIdentifier} from ${sourceIp} (${location}).`,
    severity: 'Critical',
    status: 'New',
    sourceIp,
    location,
    affectedAsset: decoy.decoyIdentifier,
    riskScore: 96,
    recommendedAction: `Quarantine actor session, block ${sourceIp} at edge firewall, and preserve forensic snapshot.`,
    isHoneypot: true,
    xai: {
      whyDetected: `Honeypot deception tripwire activated: legitimate users never interact with decoy asset "${decoy.name}".`,
      suspiciousActivity: `Simulated intruder probed ${decoy.resourceType} (${decoy.decoyIdentifier}) from ${sourceIp}.`,
      riskScore: 96,
      confidence: 99,
      affectedDomain: decoy.domain,
      affectedAsset: decoy.decoyIdentifier,
      recommendedAction: `Revoke associated tokens, isolate source IP ${sourceIp}, and escalate to ${decoy.domain} SOC lead.`,
      modelVersion: 'CyberShield-XAI v2.4 (Demo Deception Engine)',
      featureSignals: [
        {
          signal: 'Decoy Canary Access',
          weight: 54,
          detail: `Direct interaction recorded against zero-traffic bait asset ${decoy.id}.`,
        },
        {
          signal: 'Untrusted Source IP / ASN',
          weight: 28,
          detail: `Connection originated from ${sourceIp} (${location}) outside allowlisted subnets.`,
        },
        {
          signal: 'Privileged Recon Pattern',
          weight: 18,
          detail: `Request signature matches automated enumeration targeting ${decoy.classification}.`,
        },
      ],
    },
  };

  return {alert, hit, timestamp};
}
