import type {ExplainableAiDetails, SecurityDomain} from '../src/types/cyber.ts';

interface XaiInput {
  domain: SecurityDomain;
  title: string;
  description: string;
  affectedAsset: string;
  riskScore: number;
  recommendedAction: string;
  isHoneypot?: boolean;
  sourceIp?: string;
  location?: string;
}

export function buildXaiExplanation(input: XaiInput): ExplainableAiDetails {
  const {
    domain,
    title,
    description,
    affectedAsset,
    riskScore,
    recommendedAction,
    isHoneypot = false,
    sourceIp = '198.51.100.1',
    location = 'Unknown Origin',
  } = input;

  if (isHoneypot) {
    return {
      whyDetected: `Zero-false-positive AI Honeypot tripwire fired because an unauthorized actor (${sourceIp}, ${location}) interacted with a synthetic decoy asset (${affectedAsset}) that no legitimate workflow ever queries.`,
      suspiciousActivity: `${title}: ${description}`,
      riskScore,
      confidence: 99,
      affectedDomain: domain,
      affectedAsset,
      recommendedAction,
      modelVersion: 'CyberShield-XAI-v4.2 (Deception Engine)',
      featureSignals: [
        {
          signal: 'Decoy Tripwire Interaction',
          weight: 52,
          detail: `Direct read/probe against isolated honeypot resource "${affectedAsset}".`,
        },
        {
          signal: 'Zero Legitimate Access Baseline',
          weight: 28,
          detail: 'Resource has 0 authorized production callers in RBAC graph.',
        },
        {
          signal: 'Unverified Origin Telemetry',
          weight: 20,
          detail: `Source ${sourceIp} (${location}) lacks signed service identity.`,
        },
      ],
    };
  }

  const lower = `${title} ${description}`.toLowerCase();

  if (domain === 'Government') {
    const isExam = lower.includes('exam');
    return {
      whyDetected: isExam
        ? `AI sequence model detected an out-of-window mirror/decryption request targeting sealed examination assets from ${sourceIp} (${location}), violating release-schedule policy.`
        : `AI behavioral baseline flagged off-hours registry mutation & privilege anomalies on ${affectedAsset} deviating 4.8x from registrar shift patterns.`,
      suspiciousActivity: `${title} — ${description}`,
      riskScore,
      confidence: Math.min(97, Math.max(82, riskScore + 6)),
      affectedDomain: domain,
      affectedAsset,
      recommendedAction,
      modelVersion: 'CyberShield-XAI-v4.2 (GovGuard)',
      featureSignals: [
        {
          signal: isExam ? 'Pre-Release Vault Access' : 'Off-Hours Mutation Burst',
          weight: 44,
          detail: isExam
            ? 'Access requested outside authorized examination window.'
            : 'Multiple deed metadata edits without supervisor token.',
        },
        {
          signal: 'Unverified VPN / Origin Shift',
          weight: 33,
          detail: `Traffic originated from ${sourceIp} (${location}).`,
        },
        {
          signal: 'Privilege Boundary Deviation',
          weight: 23,
          detail: `Role behavioral score exceeded 0.72 anomaly threshold on ${affectedAsset}.`,
        },
      ],
    };
  }

  if (domain === 'Banking') {
    const isWire = lower.includes('transaction') || lower.includes('wire') || lower.includes('structuring');
    return {
      whyDetected: isWire
        ? `AI transaction velocity & amount-outlier model detected a 6.4x deviation from the 90-day account baseline combined with high-risk corridor routing (${location}).`
        : `AI authentication anomaly detector observed rapid distributed credential failures and impossible-travel token reuse against ${affectedAsset}.`,
      suspiciousActivity: `${title} — ${description}`,
      riskScore,
      confidence: Math.min(98, Math.max(84, riskScore + 5)),
      affectedDomain: domain,
      affectedAsset,
      recommendedAction,
      modelVersion: 'CyberShield-XAI-v4.2 (FinFraud)',
      featureSignals: [
        {
          signal: isWire ? '6.4x Amount & Velocity Outlier' : 'Credential Stuffing Cadence',
          weight: 46,
          detail: isWire
            ? 'Transfer amount & split timing deviate sharply from historical profile.'
            : '19 failed attempts in < 90s across correlated accounts.',
        },
        {
          signal: 'High-Risk Geolocation / Proxy ASN',
          weight: 31,
          detail: `Session traced to ${sourceIp} (${location}).`,
        },
        {
          signal: 'Session & MFA Trust Deficit',
          weight: 23,
          detail: `Request lacked step-up hardware verification on ${affectedAsset}.`,
        },
      ],
    };
  }

  // Healthcare
  const isBulk = lower.includes('bulk') || lower.includes('export') || lower.includes('dicom');
  return {
    whyDetected: isBulk
      ? `AI DLP & exfiltration detector flagged an abnormal volume spike (420+ medical files in < 90s) far exceeding normal clinician chart review rates.`
      : `AI RBAC graph model flagged cross-department Protected Health Information (PHI) reads on ${affectedAsset} outside assigned care-team boundaries.`,
    suspiciousActivity: `${title} — ${description}`,
    riskScore,
    confidence: Math.min(98, Math.max(83, riskScore + 6)),
    affectedDomain: domain,
    affectedAsset,
    recommendedAction,
    modelVersion: 'CyberShield-XAI-v4.2 (MedShield)',
    featureSignals: [
      {
        signal: isBulk ? 'Mass PHI Export Volume' : 'Out-of-Department EHR Read',
        weight: 47,
        detail: isBulk
          ? 'Export throughput exceeded normal clinical baseline by 12x.'
          : 'User lacked active care-team relationship to target patient ward.',
      },
      {
        signal: 'Endpoint & Shift Anomaly',
        weight: 29,
        detail: `Terminal ${sourceIp} (${location}) triggered off-shift risk rules.`,
      },
      {
        signal: 'Sensitive Record Sensitivity Weight',
        weight: 24,
        detail: `High HIPAA sensitivity classification on ${affectedAsset}.`,
      },
    ],
  };
}
