import type {
  AuditLogEntry,
  ChatMessage,
  LiveThreatEvent,
  RoleDefinition,
  SecurityAlert,
  SecurityDomain,
  ThreatMapNode,
  TrendPoint,
  UserRole,
  UserSettingsState,
} from '../types/cyber';
import {
  BANKING_ACTIVITIES,
  BANKING_ALERTS,
  BANKING_AUDIT_LOGS,
  BANKING_LIVE_EVENTS,
  BANKING_MAP_NODES,
  BANKING_REPORT_RISK_TREND,
  BANKING_SIMULATED_POOL,
  BANKING_THREAT_TYPES,
  BANKING_TREND_DATA,
} from './bankingData';
import {
  GOVERNMENT_ACTIVITIES,
  GOVERNMENT_ALERTS,
  GOVERNMENT_AUDIT_LOGS,
  GOVERNMENT_LIVE_EVENTS,
  GOVERNMENT_MAP_NODES,
  GOVERNMENT_REPORT_RISK_TREND,
  GOVERNMENT_SIMULATED_POOL,
  GOVERNMENT_THREAT_TYPES,
  GOVERNMENT_TREND_DATA,
} from './governmentData';
import {
  HEALTHCARE_ACTIVITIES,
  HEALTHCARE_ALERTS,
  HEALTHCARE_AUDIT_LOGS,
  HEALTHCARE_LIVE_EVENTS,
  HEALTHCARE_MAP_NODES,
  HEALTHCARE_REPORT_RISK_TREND,
  HEALTHCARE_SIMULATED_POOL,
  HEALTHCARE_THREAT_TYPES,
  HEALTHCARE_TREND_DATA,
} from './healthcareData';

export {
  BANKING_ACTIVITIES,
  BANKING_ALERTS,
  BANKING_AUDIT_LOGS,
  BANKING_LIVE_EVENTS,
  BANKING_MAP_NODES,
  BANKING_TREND_DATA,
  GOVERNMENT_ACTIVITIES,
  GOVERNMENT_ALERTS,
  GOVERNMENT_AUDIT_LOGS,
  GOVERNMENT_LIVE_EVENTS,
  GOVERNMENT_MAP_NODES,
  GOVERNMENT_TREND_DATA,
  HEALTHCARE_ACTIVITIES,
  HEALTHCARE_ALERTS,
  HEALTHCARE_AUDIT_LOGS,
  HEALTHCARE_LIVE_EVENTS,
  HEALTHCARE_MAP_NODES,
  HEALTHCARE_TREND_DATA,
};

export const ROLES: Record<UserRole, RoleDefinition> = {
  super_admin: {
    id: 'super_admin',
    label: 'Super Admin',
    shortLabel: 'Admin',
    description: 'Full cross-domain visibility across Government, Banking & Healthcare.',
    defaultRoute: '/dashboard',
    allowedDomains: ['Government', 'Banking', 'Healthcare'],
    defaultEmail: 'admin@cybershield.ai',
    defaultName: 'Admin User',
    badgeColor: 'from-blue-500 to-indigo-500',
  },
  government_officer: {
    id: 'government_officer',
    label: 'Government Security Officer',
    shortLabel: 'Gov Officer',
    description: 'Strict Government-only access: land registries & examination data protection.',
    defaultRoute: '/domains/government',
    allowedDomains: ['Government'],
    defaultEmail: 'gov.officer@cybershield.ai',
    defaultName: 'Arjun Mehta',
    badgeColor: 'from-cyan-500 to-blue-500',
  },
  banking_analyst: {
    id: 'banking_analyst',
    label: 'Banking Security Analyst',
    shortLabel: 'Bank Analyst',
    description: 'Strict Banking-only access: high-value transactions & account security.',
    defaultRoute: '/domains/banking',
    allowedDomains: ['Banking'],
    defaultEmail: 'banking.analyst@cybershield.ai',
    defaultName: 'Priya Nair',
    badgeColor: 'from-indigo-500 to-violet-500',
  },
  healthcare_officer: {
    id: 'healthcare_officer',
    label: 'Healthcare Security Officer',
    shortLabel: 'Health Officer',
    description: 'Strict Healthcare-only access: patient EHR & medical report protection.',
    defaultRoute: '/domains/healthcare',
    allowedDomains: ['Healthcare'],
    defaultEmail: 'health.officer@cybershield.ai',
    defaultName: 'Dr. Elena Ross',
    badgeColor: 'from-emerald-500 to-teal-500',
  },
};

export const MAIN_DASHBOARD_KPIS = [
  {
    id: 'total-events',
    label: 'Total Events',
    value: '2,480',
    delta: '+12%',
    trend: 'up' as const,
    accent: 'blue' as const,
    subtitle: 'Monitored across 3 domains',
  },
  {
    id: 'threats-detected',
    label: 'Threats Detected',
    value: '247',
    delta: '-8%',
    trend: 'down' as const,
    accent: 'red' as const,
    subtitle: 'AI anomaly score > 65',
  },
  {
    id: 'under-review',
    label: 'Under Review',
    value: '63',
    delta: '5%',
    trend: 'neutral' as const,
    accent: 'amber' as const,
    subtitle: 'Assigned to SOC analysts',
  },
  {
    id: 'protected',
    label: 'Protected',
    value: '2,170',
    delta: '+13%',
    trend: 'up' as const,
    accent: 'emerald' as const,
    subtitle: 'Auto-mitigated & verified',
  },
];

export const DOMAIN_STATUS_OVERVIEW = [
  {
    domain: 'Government' as const,
    score: 85,
    status: 'Healthy',
    delta: '+3.2%',
    color: '#38bdf8',
    trackColor: 'rgba(56, 189, 248, 0.16)',
    route: '/domains/government',
    summary: 'Land Registry & Exam Vault',
  },
  {
    domain: 'Banking' as const,
    score: 78,
    status: 'Healthy',
    delta: '+1.8%',
    color: '#818cf8',
    trackColor: 'rgba(129, 140, 248, 0.16)',
    route: '/domains/banking',
    summary: 'Core Payments & Auth Gateway',
  },
  {
    domain: 'Healthcare' as const,
    score: 92,
    status: 'Healthy',
    delta: '+4.5%',
    color: '#34d399',
    trackColor: 'rgba(52, 211, 153, 0.16)',
    route: '/domains/healthcare',
    summary: 'Patient EHR & Lab Reports',
  },
];

export const MAIN_THREAT_ACTIVITY: TrendPoint[] = [
  {label: 'Mon', value: 42, secondary: 18},
  {label: 'Tue', value: 58, secondary: 24},
  {label: 'Wed', value: 51, secondary: 21},
  {label: 'Thu', value: 79, secondary: 34},
  {label: 'Fri', value: 64, secondary: 27},
  {label: 'Sat', value: 48, secondary: 19},
  {label: 'Sun', value: 55, secondary: 22},
];

export const INITIAL_ALERTS: SecurityAlert[] = [
  ...HEALTHCARE_ALERTS,
  ...BANKING_ALERTS,
  ...GOVERNMENT_ALERTS,
];

export const REPORTS_RISK_TREND: Record<string, TrendPoint[]> = {
  'Last 7 Days': [
    {label: 'Dec 15', value: 52},
    {label: 'Dec 16', value: 59},
    {label: 'Dec 17', value: 64},
    {label: 'Dec 18', value: 58},
    {label: 'Dec 19', value: 74},
    {label: 'Dec 20', value: 69},
    {label: 'Dec 21', value: 72},
  ],
  'Last 30 Days': [
    {label: 'Apr 1', value: 41},
    {label: 'Apr 8', value: 62},
    {label: 'Apr 15', value: 58},
    {label: 'Apr 22', value: 72},
    {label: 'Apr 30', value: 66},
  ],
  'Last 90 Days': [
    {label: 'Oct', value: 48},
    {label: 'Nov', value: 63},
    {label: 'Dec', value: 72},
  ],
};

export const TOP_THREAT_TYPES = [
  {name: 'Anomaly', value: 45, color: '#38bdf8'},
  {name: 'Unauthorized', value: 35, color: '#8b5cf6'},
  {name: 'Malicious', value: 20, color: '#f43f5e'},
];

export const DOMAIN_ANALYTICS_COMPARISON = [
  {domain: 'Government', detected: 48, blocked: 44, riskScore: 72},
  {domain: 'Banking', detected: 73, blocked: 68, riskScore: 68},
  {domain: 'Healthcare', detected: 37, blocked: 35, riskScore: 75},
];

export const AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-SYS-510',
    timestamp: '2026-12-21 10:46:11',
    user: 'admin@cybershield.ai',
    role: 'Super Admin',
    domain: 'System',
    action: 'Updated AI anomaly threshold to 0.72 across all domains',
    outcome: 'Success',
    ipAddress: '198.51.100.5',
  },
  ...HEALTHCARE_AUDIT_LOGS,
  ...BANKING_AUDIT_LOGS,
  ...GOVERNMENT_AUDIT_LOGS,
];

export const INITIAL_LIVE_EVENTS: LiveThreatEvent[] = [
  ...GOVERNMENT_LIVE_EVENTS,
  ...BANKING_LIVE_EVENTS,
  ...HEALTHCARE_LIVE_EVENTS,
].sort((a, b) => b.time.localeCompare(a.time));

export const SIMULATED_EVENT_POOL: Omit<LiveThreatEvent, 'id' | 'time'>[] = [
  ...GOVERNMENT_SIMULATED_POOL,
  ...BANKING_SIMULATED_POOL,
  ...HEALTHCARE_SIMULATED_POOL,
];

export const THREAT_MAP_NODES: ThreatMapNode[] = [
  ...GOVERNMENT_MAP_NODES,
  ...BANKING_MAP_NODES,
  ...HEALTHCARE_MAP_NODES,
];

// ============================================================================
// Strict Domain-Scoped Data Selectors (Zero Cross-Domain Leakage)
// ============================================================================

export function getAlertsForDomains(allowedDomains: SecurityDomain[]): SecurityAlert[] {
  const result: SecurityAlert[] = [];
  if (allowedDomains.includes('Government')) result.push(...GOVERNMENT_ALERTS);
  if (allowedDomains.includes('Banking')) result.push(...BANKING_ALERTS);
  if (allowedDomains.includes('Healthcare')) result.push(...HEALTHCARE_ALERTS);
  return result;
}

export function getLiveEventsForDomains(allowedDomains: SecurityDomain[]): LiveThreatEvent[] {
  const result: LiveThreatEvent[] = [];
  if (allowedDomains.includes('Government')) result.push(...GOVERNMENT_LIVE_EVENTS);
  if (allowedDomains.includes('Banking')) result.push(...BANKING_LIVE_EVENTS);
  if (allowedDomains.includes('Healthcare')) result.push(...HEALTHCARE_LIVE_EVENTS);
  return result.sort((a, b) => b.time.localeCompare(a.time));
}

export function getSimulatedPoolForDomains(
  allowedDomains: SecurityDomain[],
): Omit<LiveThreatEvent, 'id' | 'time'>[] {
  const result: Omit<LiveThreatEvent, 'id' | 'time'>[] = [];
  if (allowedDomains.includes('Government')) result.push(...GOVERNMENT_SIMULATED_POOL);
  if (allowedDomains.includes('Banking')) result.push(...BANKING_SIMULATED_POOL);
  if (allowedDomains.includes('Healthcare')) result.push(...HEALTHCARE_SIMULATED_POOL);
  return result;
}

export function getMapNodesForDomains(allowedDomains: SecurityDomain[]): ThreatMapNode[] {
  const result: ThreatMapNode[] = [];
  if (allowedDomains.includes('Government')) result.push(...GOVERNMENT_MAP_NODES);
  if (allowedDomains.includes('Banking')) result.push(...BANKING_MAP_NODES);
  if (allowedDomains.includes('Healthcare')) result.push(...HEALTHCARE_MAP_NODES);
  return result;
}

export function getAuditLogsForDomains(allowedDomains: SecurityDomain[]): AuditLogEntry[] {
  if (allowedDomains.length === 3) {
    return AUDIT_LOGS;
  }
  const result: AuditLogEntry[] = [];
  if (allowedDomains.includes('Government')) result.push(...GOVERNMENT_AUDIT_LOGS);
  if (allowedDomains.includes('Banking')) result.push(...BANKING_AUDIT_LOGS);
  if (allowedDomains.includes('Healthcare')) result.push(...HEALTHCARE_AUDIT_LOGS);
  return result;
}

export function getRiskTrendForDomains(
  allowedDomains: SecurityDomain[],
  dateRange: string,
): {data: TrendPoint[]; latestRisk: number} {
  if (allowedDomains.length === 3) {
    return {data: REPORTS_RISK_TREND[dateRange], latestRisk: 72};
  }
  const domain = allowedDomains[0];
  if (domain === 'Government') {
    return {data: GOVERNMENT_REPORT_RISK_TREND[dateRange], latestRisk: 72};
  }
  if (domain === 'Banking') {
    return {data: BANKING_REPORT_RISK_TREND[dateRange], latestRisk: 68};
  }
  return {data: HEALTHCARE_REPORT_RISK_TREND[dateRange], latestRisk: 75};
}

const THREAT_TYPES_BY_RANGE: Record<
  'all' | SecurityDomain,
  Record<string, Array<{name: string; value: number; color: string}>>
> = {
  all: {
    'Last 7 Days': [
      {name: 'Behavioral Anomaly', value: 42, color: '#38bdf8'},
      {name: 'Unauthorized Access', value: 31, color: '#8b5cf6'},
      {name: 'Data Exfiltration', value: 18, color: '#f43f5e'},
      {name: 'Credential Abuse', value: 9, color: '#f59e0b'},
    ],
    'Last 30 Days': [
      {name: 'Behavioral Anomaly', value: 38, color: '#38bdf8'},
      {name: 'Unauthorized Access', value: 29, color: '#8b5cf6'},
      {name: 'Data Exfiltration', value: 21, color: '#f43f5e'},
      {name: 'Credential Abuse', value: 12, color: '#f59e0b'},
    ],
    'Last 90 Days': [
      {name: 'Behavioral Anomaly', value: 46, color: '#38bdf8'},
      {name: 'Unauthorized Access', value: 26, color: '#8b5cf6'},
      {name: 'Data Exfiltration', value: 17, color: '#f43f5e'},
      {name: 'Credential Abuse', value: 11, color: '#f59e0b'},
    ],
  },
  Government: {
    'Last 7 Days': [
      {name: 'Land Deed Anomaly', value: 44, color: '#38bdf8'},
      {name: 'Exam Vault Probes', value: 32, color: '#8b5cf6'},
      {name: 'Privilege Escalation', value: 16, color: '#f43f5e'},
      {name: 'API Scraping', value: 8, color: '#f59e0b'},
    ],
    'Last 30 Days': GOVERNMENT_THREAT_TYPES,
    'Last 90 Days': [
      {name: 'Land Deed Anomaly', value: 49, color: '#38bdf8'},
      {name: 'Exam Vault Probes', value: 28, color: '#8b5cf6'},
      {name: 'Privilege Escalation', value: 15, color: '#f43f5e'},
      {name: 'API Scraping', value: 8, color: '#f59e0b'},
    ],
  },
  Banking: {
    'Last 7 Days': [
      {name: 'Wire Fraud Anomaly', value: 51, color: '#8b5cf6'},
      {name: 'Brute-Force Logins', value: 27, color: '#38bdf8'},
      {name: 'Account Takeover', value: 14, color: '#f43f5e'},
      {name: 'Token Replay', value: 8, color: '#f59e0b'},
    ],
    'Last 30 Days': BANKING_THREAT_TYPES,
    'Last 90 Days': [
      {name: 'Wire Fraud Anomaly', value: 43, color: '#8b5cf6'},
      {name: 'Brute-Force Logins', value: 31, color: '#38bdf8'},
      {name: 'Account Takeover', value: 17, color: '#f43f5e'},
      {name: 'Token Replay', value: 9, color: '#f59e0b'},
    ],
  },
  Healthcare: {
    'Last 7 Days': [
      {name: 'Unauthorized EHR Read', value: 48, color: '#34d399'},
      {name: 'Bulk Report Export', value: 29, color: '#38bdf8'},
      {name: 'Dormant Key Reuse', value: 15, color: '#8b5cf6'},
      {name: 'FHIR Endpoint Probe', value: 8, color: '#f59e0b'},
    ],
    'Last 30 Days': HEALTHCARE_THREAT_TYPES,
    'Last 90 Days': [
      {name: 'Unauthorized EHR Read', value: 41, color: '#34d399'},
      {name: 'Bulk Report Export', value: 34, color: '#38bdf8'},
      {name: 'Dormant Key Reuse', value: 18, color: '#8b5cf6'},
      {name: 'FHIR Endpoint Probe', value: 7, color: '#f59e0b'},
    ],
  },
};

export function getThreatTypesForDomains(
  allowedDomains: SecurityDomain[],
  dateRange = 'Last 30 Days',
) {
  const key: 'all' | SecurityDomain = allowedDomains.length === 3 ? 'all' : allowedDomains[0];
  return THREAT_TYPES_BY_RANGE[key][dateRange] ?? THREAT_TYPES_BY_RANGE[key]['Last 30 Days'];
}

export function getDomainAnalyticsComparison(allowedDomains: SecurityDomain[]) {
  if (allowedDomains.length === 3) {
    return DOMAIN_ANALYTICS_COMPARISON;
  }
  const domain = allowedDomains[0];
  if (domain === 'Government') {
    return [
      {domain: 'Land Records', detected: 29, blocked: 27, riskScore: 72},
      {domain: 'Exam Vault', detected: 19, blocked: 17, riskScore: 84},
    ];
  }
  if (domain === 'Banking') {
    return [
      {domain: 'SWIFT / Wire', detected: 34, blocked: 31, riskScore: 81},
      {domain: 'NetBanking Auth', detected: 39, blocked: 37, riskScore: 68},
    ];
  }
  return [
    {domain: 'Patient EHR', detected: 21, blocked: 20, riskScore: 85},
    {domain: 'Medical Reports', detected: 16, blocked: 15, riskScore: 75},
  ];
}

// ============================================================================
// Role-Scoped AI Copilot Helpers
// ============================================================================

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'user',
    text: 'Any suspicious activity in Banking?',
    timestamp: '10:44 AM',
  },
  {
    id: 'msg-2',
    sender: 'ai',
    text: 'Yes! I found 2 suspicious activities in the Banking domain:',
    timestamp: '10:44 AM',
    highlights: [
      {
        title: '1. Unusual transaction pattern',
        riskScore: 87,
        domain: 'Banking',
        detail: 'Cross-border wire ($142,000) deviates 6.4x from baseline.',
      },
      {
        title: '2. Multiple login attempts',
        riskScore: 72,
        domain: 'Banking',
        detail: '19 failed auth bursts from proxy nodes in Frankfurt.',
      },
    ],
    followUpActions: ['Yes, show full mitigation plan', 'Check latest threats'],
  },
];

export const COPILOT_SUGGESTED_QUESTIONS = [
  'Check latest threats',
  'Any suspicious activity in Banking?',
  'Explain Government land record alert',
  'Summarize Healthcare bulk downloads',
  'Generate executive security summary',
];

export function getCopilotStarterForDomains(allowedDomains: SecurityDomain[]): ChatMessage[] {
  if (allowedDomains.length === 3) {
    return INITIAL_CHAT_MESSAGES;
  }
  const domain = allowedDomains[0];
  if (domain === 'Government') {
    return [
      {
        id: 'msg-gov-1',
        sender: 'user',
        text: 'Any suspicious activity in Government Security?',
        timestamp: '10:44 AM',
      },
      {
        id: 'msg-gov-2',
        sender: 'ai',
        text: 'Yes! I detected 2 priority Government Security anomalies (Demo Data):',
        timestamp: '10:44 AM',
        highlights: [
          {
            title: '1. Suspicious Land Deed Modification',
            riskScore: 91,
            domain: 'Government',
            detail: 'After-hours mutation probe on Parcel #LR-98214 from unverified VPN.',
          },
          {
            title: '2. Exam Vault Mirror Probe',
            riskScore: 94,
            domain: 'Government',
            detail: 'Unauthorized Civil Services Exam Set-B download attempt blocked.',
          },
        ],
        followUpActions: ['Show Government mitigation plan', 'Check latest Government threats'],
      },
    ];
  }
  if (domain === 'Banking') {
    return INITIAL_CHAT_MESSAGES;
  }
  return [
    {
      id: 'msg-hlt-1',
      sender: 'user',
      text: 'Any suspicious activity in Healthcare Security?',
      timestamp: '10:44 AM',
    },
    {
      id: 'msg-hlt-2',
      sender: 'ai',
      text: 'Yes! I found 2 active Healthcare Security threats (Demo Data):',
      timestamp: '10:44 AM',
      highlights: [
        {
          title: '1. Unauthorized Patient EHR Read',
          riskScore: 92,
          domain: 'Healthcare',
          detail: 'Non-oncology credential attempted access to Ward-9 confidential files.',
        },
        {
          title: '2. Bulk Medical Report Download',
          riskScore: 83,
          domain: 'Healthcare',
          detail: '420 diagnostic PDFs queued in 90s; export quota throttled.',
        },
      ],
      followUpActions: ['Show Healthcare mitigation plan', 'Check latest Healthcare threats'],
    },
  ];
}

export function getCopilotSuggestionsForDomains(allowedDomains: SecurityDomain[]): string[] {
  if (allowedDomains.length === 3) {
    return COPILOT_SUGGESTED_QUESTIONS;
  }
  const domain = allowedDomains[0];
  if (domain === 'Government') {
    return [
      'Check latest Government threats',
      'Explain Government land record alert',
      'Inspect Exam Vault security status',
      'Generate Government security summary',
    ];
  }
  if (domain === 'Banking') {
    return [
      'Check latest Banking threats',
      'Any suspicious activity in Banking?',
      'Explain high-value wire anomaly',
      'Generate Banking security summary',
    ];
  }
  return [
    'Check latest Healthcare threats',
    'Summarize Healthcare bulk downloads',
    'Explain Ward-9 patient record alert',
    'Generate Healthcare security summary',
  ];
}

export function generateMockCopilotReply(
  input: string,
  allowedDomains: SecurityDomain[] = ['Government', 'Banking', 'Healthcare'],
): Omit<ChatMessage, 'id' | 'timestamp'> {
  const q = input.toLowerCase();
  const isSuperAdmin = allowedDomains.length === 3;

  // Enforce strict RBAC on cross-domain queries
  if (!isSuperAdmin) {
    const allowed = allowedDomains[0];
    if (
      (q.includes('government') || q.includes('land') || q.includes('exam')) &&
      allowed !== 'Government'
    ) {
      return {
        sender: 'ai',
        text: `Access restricted: Your role is scoped strictly to ${allowed} Security. Government telemetry cannot be queried.`,
        followUpActions: [`Check latest ${allowed} threats`],
      };
    }
    if (
      (q.includes('bank') || q.includes('swift') || q.includes('transaction')) &&
      allowed !== 'Banking'
    ) {
      return {
        sender: 'ai',
        text: `Access restricted: Your role is scoped strictly to ${allowed} Security. Banking telemetry cannot be queried.`,
        followUpActions: [`Check latest ${allowed} threats`],
      };
    }
    if (
      (q.includes('health') || q.includes('patient') || q.includes('medical') || q.includes('ehr')) &&
      allowed !== 'Healthcare'
    ) {
      return {
        sender: 'ai',
        text: `Access restricted: Your role is scoped strictly to ${allowed} Security. Healthcare telemetry cannot be queried.`,
        followUpActions: [`Check latest ${allowed} threats`],
      };
    }
  }

  if (
    allowedDomains.includes('Government') &&
    (q.includes('government') || q.includes('land') || q.includes('exam') || (!isSuperAdmin && allowedDomains[0] === 'Government'))
  ) {
    return {
      sender: 'ai',
      text: 'Government Security is currently at 85% Healthy (Risk Score: 72/100). Active anomalies in your scope:',
      highlights: [
        {
          title: 'Unusual land record access (#LR-98214)',
          riskScore: 91,
          domain: 'Government',
          detail: 'After-hours deed mutation attempt from unverified VPN blocked.',
        },
        {
          title: 'Exam paper download probe',
          riskScore: 94,
          domain: 'Government',
          detail: 'Unauthorized secondary mirror request on Civil Services Set-B.',
        },
      ],
      followUpActions: ['Generate Government security summary', 'Check latest Government threats'],
    };
  }

  if (
    allowedDomains.includes('Healthcare') &&
    (q.includes('health') || q.includes('patient') || q.includes('bulk') || q.includes('medical') || (!isSuperAdmin && allowedDomains[0] === 'Healthcare'))
  ) {
    return {
      sender: 'ai',
      text: 'Healthcare Security stands at 92% Healthy with 37 flagged events this week. Active anomalies in your scope:',
      highlights: [
        {
          title: 'Unauthorized VIP EHR Read',
          riskScore: 92,
          domain: 'Healthcare',
          detail: 'Non-oncology credential attempted access to Ward-9 confidential files.',
        },
        {
          title: 'Bulk Medical Report Download',
          riskScore: 83,
          domain: 'Healthcare',
          detail: '420 diagnostic PDFs queued in 90s; export quota automatically throttled.',
        },
      ],
      followUpActions: ['Generate Healthcare security summary', 'Check latest Healthcare threats'],
    };
  }

  if (
    allowedDomains.includes('Banking') &&
    (q.includes('bank') || q.includes('transaction') || q.includes('login') || q.includes('yes') || q.includes('mitigation') || (!isSuperAdmin && allowedDomains[0] === 'Banking'))
  ) {
    return {
      sender: 'ai',
      text: 'Banking Security active telemetry (Risk Score: 68/100). Two priority suspicious activities detected:',
      highlights: [
        {
          title: 'High-Value Transaction Anomaly',
          riskScore: 89,
          domain: 'Banking',
          detail: 'Offshore SWIFT wire ($142,000) held for secondary verification.',
        },
        {
          title: 'Multiple Failed Login Attempts',
          riskScore: 81,
          domain: 'Banking',
          detail: '19 failed auth bursts in 90s rate-limited at NetBanking gateway.',
        },
      ],
      followUpActions: ['Generate Banking security summary', 'Check latest Banking threats'],
    };
  }

  if (q.includes('report') || q.includes('summary') || q.includes('generate')) {
    return {
      sender: 'ai',
      text: 'Executive Multi-Domain Summary ready: 2,480 total events analyzed, 247 threats detected, 2,170 records actively protected (87.5% auto-mitigation rate).',
      highlights: [
        {
          title: 'Top Threat Vector: Behavioral Anomaly (45%)',
          riskScore: 75,
          domain: 'Healthcare',
          detail: 'Followed by Unauthorized Access (35%) and Malicious Payloads (20%).',
        },
      ],
      followUpActions: ['Check latest threats'],
    };
  }

  return {
    sender: 'ai',
    text: 'I scanned real-time telemetry across Government, Banking, and Healthcare. Here are the top active threats right now:',
    highlights: [
      {
        title: 'Exam Vault Mirror Probe',
        riskScore: 94,
        domain: 'Government',
        detail: 'Blocked unauthorized download attempt on sealed examination papers.',
      },
      {
        title: 'VIP Patient Record Read',
        riskScore: 92,
        domain: 'Healthcare',
        detail: 'Session revoked after cross-department EHR access anomaly.',
      },
      {
        title: 'High-Value SWIFT Anomaly',
        riskScore: 89,
        domain: 'Banking',
        detail: 'Transaction held for secondary analyst verification.',
      },
    ],
    followUpActions: ['Explain Government land record alert', 'Any suspicious activity in Banking?'],
  };
}

export const DEFAULT_SETTINGS: UserSettingsState = {
  profile: {
    fullName: 'Admin User',
    email: 'admin@cybershield.ai',
    department: 'Multi-Domain SOC Operations',
    phone: '+1 (555) 019-4820',
    timezone: 'UTC+05:30 (IST)',
  },
  security: {
    biometricPrompt: true,
    sessionTimeoutMinutes: 30,
    ipAllowlistEnabled: true,
  },
  notifications: {
    criticalAlerts: true,
    domainWarnings: true,
    bulkDownloadAlerts: true,
    dailyDigestEmail: false,
    soundEffects: true,
  },
  api: {
    apiKey: 'cs_live_98f2a7c4e1b094d382a7f19c',
    webhookUrl: 'https://soc.cybershield.internal/hooks/v2/alerts',
    rateLimitPerMin: 1200,
    telemetryStreaming: true,
  },
  system: {
    aiSensitivity: 78,
    autoQuarantine: true,
    retentionDays: 90,
    realtimePollingSec: 4,
  },
};
