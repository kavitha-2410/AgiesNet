export type UserRole =
  | 'super_admin'
  | 'government_officer'
  | 'banking_analyst'
  | 'healthcare_officer';

export type SecurityDomain = 'Government' | 'Banking' | 'Healthcare';

export type AlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type AlertStatus = 'New' | 'Investigating' | 'Resolved';

export type AuditCategory =
  | 'AUTH'
  | 'DATA_ACCESS'
  | 'DOWNLOAD'
  | 'MODIFICATION'
  | 'SECURITY_ACTION';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  defaultRoute: string;
  allowedDomains: SecurityDomain[];
  defaultEmail: string;
  defaultName: string;
  badgeColor: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatarInitials: string;
  lastLogin: string;
  mfaEnabled?: boolean;
}

export interface MfaChallengeResponse {
  mfaRequired: boolean;
  challengeId: string;
  nonce: string;
  email: string;
  role: UserRole;
  authenticatorName: string;
  keyHandle: string;
  expiresInSeconds: number;
  message: string;
}

export interface XaiFeatureSignal {
  signal: string;
  weight: number; // percentage 0-100
  detail: string;
}

export interface ExplainableAiDetails {
  whyDetected: string;
  suspiciousActivity: string;
  riskScore: number;
  confidence: number;
  affectedDomain: SecurityDomain;
  affectedAsset: string;
  recommendedAction: string;
  featureSignals: XaiFeatureSignal[];
  modelVersion: string;
}

export interface SecurityAlert {
  id: string;
  timestamp: string;
  date: string;
  domain: SecurityDomain;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  sourceIp: string;
  location: string;
  affectedAsset: string;
  riskScore: number;
  recommendedAction: string;
  isHoneypot?: boolean;
  xai?: ExplainableAiDetails;
}

export interface TrendPoint {
  label: string;
  value: number;
  secondary?: number;
  baseline?: number;
}

export interface DomainActivityRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resource: string;
  ipAddress: string;
  riskLevel: AlertSeverity;
  status: string;
}

export interface LiveThreatEvent {
  id: string;
  time: string;
  domain: SecurityDomain;
  eventType:
    | 'Suspicious Login'
    | 'Unauthorized Access'
    | 'Bulk Download'
    | 'Record Modification'
    | 'High-Value Anomaly'
    | 'Land Record Access'
    | 'Exam Data Threat'
    | 'Account Access Threat'
    | 'Medical Data Threat'
    | 'Honeypot Trap';
  message: string;
  severity: AlertSeverity;
  riskScore: number;
  sourceIp: string;
  city: string;
  country: string;
  location: string;
  region: string;
  mapNodeId: string;
  blocked: boolean;
  isHoneypot?: boolean;
  xai?: ExplainableAiDetails;
}

export interface ThreatMapNode {
  id: string;
  region: string;
  city: string;
  country: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  targetDomain: SecurityDomain;
  threatType: string;
  severity: AlertSeverity;
  riskScore: number;
  activeThreats: number;
  sourceIp: string;
  lastSeen: string;
  summary: string;
}

export interface HoneypotDecoy {
  id: string;
  domain: SecurityDomain;
  name: string;
  resourceType: string;
  decoyIdentifier: string;
  classification: string;
  baitValue: string;
  status: 'Active' | 'Triggered' | 'Disabled';
  hitCount: number;
  lastTriggeredAt: string | null;
  createdAt: string;
}

export interface HoneypotHit {
  id: string;
  decoyId: string;
  decoyName: string;
  domain: SecurityDomain;
  actor: string;
  sourceIp: string;
  location: string;
  actionAttempted: string;
  alertId: string;
  riskScore: number;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  userName?: string;
  role: string;
  domain: SecurityDomain | 'System';
  category?: AuditCategory;
  action: string;
  resource?: string;
  outcome: 'Success' | 'Blocked' | 'Flagged';
  ipAddress: string;
  details?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  highlights?: Array<{
    title: string;
    riskScore: number;
    domain: SecurityDomain;
    detail: string;
    xai?: ExplainableAiDetails;
  }>;
  followUpActions?: string[];
}

export interface UserSettingsState {
  profile: {
    fullName: string;
    email: string;
    department: string;
    phone: string;
    timezone: string;
  };
  security: {
    twoFactorEnabled: boolean;
    biometricPrompt: boolean;
    sessionTimeoutMinutes: number;
    ipAllowlistEnabled: boolean;
  };
  notifications: {
    criticalAlerts: boolean;
    domainWarnings: boolean;
    bulkDownloadAlerts: boolean;
    dailyDigestEmail: boolean;
    soundEffects: boolean;
  };
  api: {
    apiKey: string;
    webhookUrl: string;
    rateLimitPerMin: number;
    telemetryStreaming: boolean;
  };
  system: {
    aiSensitivity: number;
    autoQuarantine: boolean;
    retentionDays: number;
    realtimePollingSec: number;
  };
}
