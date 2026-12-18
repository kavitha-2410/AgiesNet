import type {
  DomainSection,
  FeatureItem,
  NavItem,
  ServiceItem,
  TeamMember,
  WorkflowStage,
} from '../types';

export const PROJECT_TITLE =
  'AI-Based Cyber Threat Detection & Intelligent Security Monitoring';
export const BRAND_NAME = 'AegisNet';

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_cyber_shield_1797490800048.jpg',
  alt: 'Sculpted dark titanium and smoked glass hexagonal shield illuminated by cobalt blue and violet rim light',
};

export const ABOUT_IMAGE = {
  src: '/src/assets/images/about_architecture_core_1797490802777.jpg',
  alt: 'Isometric three-tier security architecture with smoked glass layers and glowing cobalt and violet optical conduits',
};

export const NAV_LINKS: NavItem[] = [
  {id: 'home', label: 'Home', href: '#/'},
  {id: 'about', label: 'About', href: '#/about'},
  {id: 'services', label: 'Services', href: '#/services'},
  {id: 'domains', label: 'Domains', href: '#/domains'},
  {id: 'features', label: 'Features', href: '#/features'},
  {id: 'how-it-works', label: 'How It Works', href: '#/how-it-works'},
];

export const SCOPE_FACTS = [
  {value: '03', label: 'Critical Sectors', note: 'Government, banking, and healthcare'},
  {value: '05', label: 'Core Services', note: 'Detection, monitoring, and alerting'},
  {value: '04', label: 'Security Features', note: 'Prediction, access, risk, and data guard'},
  {value: '07', label: 'Workflow Stages', note: 'Ingestion through continuous refinement'},
];

export const ABOUT_OBJECTIVES = [
  {
    index: '01',
    title: 'Identify known and emerging cyber threats early',
    detail:
      'Move beyond static signature matching by modeling behavioral patterns across user sessions, file vaults, and network requests so unfamiliar attack sequences are flagged before damage spreads.',
  },
  {
    index: '02',
    title: 'Maintain continuous, intelligent security visibility',
    detail:
      'Observe high-value institutional logs and access trails uniformly rather than in isolated silos, reducing the blind spots between authentication gateways and backend record stores.',
  },
  {
    index: '03',
    title: 'Reduce alert fatigue through contextual risk scoring',
    detail:
      'Correlate anomaly severity with asset sensitivity and user role so security administrators receive concise, prioritized incidents instead of thousands of undifferentiated log warnings.',
  },
  {
    index: '04',
    title: 'Protect sensitive records across three high-stakes domains',
    detail:
      'Address concrete real-world vulnerabilities including land registry tampering, examination paper leakage, fraudulent banking transfers, and unauthorized modification of medical reports.',
  },
  {
    index: '05',
    title: 'Document a transparent, modular conceptual architecture',
    detail:
      'Present a clear, repeatable workflow—from log normalization to model feedback—suitable for academic evaluation, security audits, and future prototype implementation.',
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: 'Detection Method',
    traditional: 'Relies on fixed signatures and manually written threshold rules.',
    proposed: 'Learns baseline behavior to spot subtle deviations and multi-step anomalies.',
  },
  {
    dimension: 'Unknown Attacks',
    traditional: 'Struggles to catch zero-day patterns or novel insider misuse until updated.',
    proposed: 'Flags unusual sequences of actions even without a prior attack signature.',
  },
  {
    dimension: 'Alert Prioritization',
    traditional: 'Generates flat, high-volume warnings that slow manual investigation.',
    proposed: 'Assigns contextual risk scores weighted by sensitivity and user profile.',
  },
  {
    dimension: 'Domain Adaptation',
    traditional: 'Treats public archives, banking rails, and clinical records with generic rules.',
    proposed: 'Applies tailored indicators for registries, exam vaults, payments, and EHRs.',
  },
  {
    dimension: 'Long-Term Maintenance',
    traditional: 'Requires constant manual rule tuning as user workflows change.',
    proposed: 'Incorporates analyst review feedback to refine accuracy over time.',
  },
];

export const ARCHITECTURE_LAYERS = [
  {
    index: '01',
    title: 'Ingestion and Normalization Layer',
    description:
      'Collects structured and semi-structured records from authentication portals, database audit logs, payment gateways, and document repositories, then cleans and standardizes every event into a uniform timeline.',
  },
  {
    index: '02',
    title: 'Behavioral Intelligence Layer',
    description:
      'Extracts meaningful attributes—such as login timing, access frequency, geolocation drift, and file export volume—and evaluates them using anomaly detection, classification, and fraud-pattern models.',
  },
  {
    index: '03',
    title: 'Risk Decision and Alerting Layer',
    description:
      'Combines model outputs into a clear severity assessment, separating routine administrative activity from high-risk events that warrant immediate administrator alerts, access restriction, and audit archival.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'ai-threat-detection',
    index: '01',
    title: 'AI Threat Detection',
    category: 'Core Detection',
    summary:
      'Recognizes malicious patterns, intrusion attempts, and coordinated attack behavior across endpoints and record repositories.',
    description:
      'Instead of waiting for known malware hashes or manually authored firewall rules, the detection framework evaluates sequences of events using supervised and unsupervised machine learning concepts. It distinguishes legitimate administrative workflows from probing, privilege escalation, and covert data staging.',
    approach:
      'Combines historical attack-pattern classification with sequence analysis across authentication, file-system, and network audit records.',
    monitoredInputs: [
      'Authentication and privilege-change logs',
      'Database query structure and bulk read requests',
      'Outbound file transfer metadata and endpoint events',
    ],
    threatsAddressed: [
      'Credential stuffing and brute-force entry',
      'Privilege escalation and lateral movement',
      'Automated scraping and covert exfiltration',
    ],
    iconName: 'shield-alert',
  },
  {
    id: 'real-time-monitoring',
    index: '02',
    title: 'Real-Time Monitoring',
    category: 'Continuous Visibility',
    summary:
      'Tracks institutional activity streams continuously so suspicious access is examined the moment it happens.',
    description:
      'Delayed periodic log reviews allow unauthorized actors hours or days inside sensitive registries. Continuous monitoring maintains an unbroken, structured audit trail across login portals, document vaults, and transaction channels, minimizing the window between intrusion and detection.',
    approach:
      'Event-driven ingestion pipelines inspect incoming records immediately against rolling session context and expected operating hours.',
    monitoredInputs: [
      'Active user session lifecycle records',
      'Vault access schedules and custodian sign-ins',
      'API gateway traffic volume and response codes',
    ],
    threatsAddressed: [
      'After-hours access to sealed repositories',
      'Concurrent sessions from conflicting regions',
      'Sudden spikes in record lookup velocity',
    ],
    iconName: 'activity',
  },
  {
    id: 'anomaly-detection',
    index: '03',
    title: 'Anomaly Detection',
    category: 'Behavioral Analysis',
    summary:
      'Models normal baseline activity for every role and highlights quiet deviations caused by insider misuse or novel attacks.',
    description:
      'Many damaging breaches begin with valid credentials used in abnormal ways. By comparing current behavior against established peer-group and individual baselines, anomaly detection surfaces subtle shifts—such as a clerk downloading archived deeds at midnight or a clinician opening records outside their assigned ward.',
    approach:
      'Statistical profiling paired with outlier-detection models such as isolation forests and clustering baselines.',
    monitoredInputs: [
      'Individual role-based access frequency history',
      'Typical device fingerprints and workstation IDs',
      'Document type and department affinity profiles',
    ],
    threatsAddressed: [
      'Compromised insider accounts',
      'Zero-day intrusion techniques without signatures',
      'Slow, low-volume data harvesting',
    ],
    iconName: 'radar',
  },
  {
    id: 'fraud-detection',
    index: '04',
    title: 'Fraud Detection',
    category: 'Transaction Integrity',
    summary:
      'Evaluates financial transfers, account changes, and registry edits to uncover deceptive or unauthorized manipulation.',
    description:
      'Fraudulent actions often blend into legitimate traffic unless inspected across multiple contextual signals at once. This service inspects transfer velocity, beneficiary novelty, geolocation consistency, and linked-account edits to interrupt high-risk activity before settlement or permanent record alteration.',
    approach:
      'Multi-factor behavioral scoring referencing spending velocity, device consistency, and relational graph patterns.',
    monitoredInputs: [
      'Transfer amount, frequency, and payee history',
      'Recent contact, password, or KYC profile edits',
      'Merchant category and originating location data',
    ],
    threatsAddressed: [
      'Account takeover followed by rapid transfers',
      'Synthetic or unauthorized KYC modifications',
      'Coordinated mule-account routing chains',
    ],
    iconName: 'scan-search',
  },
  {
    id: 'security-alerts',
    index: '05',
    title: 'Security Alerts',
    category: 'Incident Notification',
    summary:
      'Delivers clear, prioritized notifications with concise evidence so administrators can review and act without guesswork.',
    description:
      'An effective security model is only as useful as the clarity of its warnings. Rather than flooding teams with cryptic raw log lines, the alerting layer groups related anomalies into a single structured incident summary stating who was involved, which asset was touched, why it deviated from baseline, and the recommended containment step.',
    approach:
      'Severity-tiered routing (Low, Medium, High, Critical) with alert deduplication and human-readable reasoning summaries.',
    monitoredInputs: [
      'Composite risk scores from the decision gate',
      'Correlated events linked to the same session or asset',
      'Asset criticality and custodian escalation rules',
    ],
    threatsAddressed: [
      'Missed critical incidents buried in noisy logs',
      'Slow triage due to fragmented audit context',
      'Repeated duplicate warnings for one root event',
    ],
    iconName: 'bell-ring',
  },
];

export const DOMAINS: DomainSection[] = [
  {
    id: 'government',
    index: '01',
    label: 'Government',
    sector: 'Public Infrastructure & Civic Records',
    headline: 'Safeguarding public trust in civic registries and national examinations',
    overview:
      'Public-sector digital portals hold foundational records affecting millions of citizens. Tampering with property titles or leaking confidential exam papers causes immediate legal, social, and institutional harm. Our proposed framework monitors access custody, timing, and document integrity across every sensitive workflow.',
    imageSrc: '/src/assets/images/domain_government_records_1797490797784.jpg',
    imageAlt:
      'Futuristic dark brushed-titanium civic archive pavilion enclosing frosted glass record tablets and a central crystalline vault',
    pillars: [
      {
        title: 'Land Ownership Records Protection',
        risk: 'Unauthorized registry edits, backdated ownership transfers, and bulk extraction of parcel records can create severe legal disputes and undermine public confidence in land-title systems.',
        protection:
          'Continuously verifies custodian sessions against expected approval chains, monitors mutation frequency per registrar account, and flags unexpected modifications to dormant or high-value property deeds before final publication.',
        indicators: [
          'Edits performed outside scheduled registry office hours',
          'Ownership mutations missing linked verification approvals',
          'Repeated lookup or export of unrelated regional parcel IDs',
        ],
      },
      {
        title: 'Government Exam Paper Leakage Detection',
        risk: 'Confidential question papers move through drafting, encryption, storage, and distribution checkpoints. Even a single unauthorized download, print request, or premature decryption exposes an entire examination cycle.',
        protection:
          'Enforces strict time-window behavioral baselines around sealed examination vaults, detecting anomalous credential use, premature decryption attempts, unfamiliar IP routes, and abnormal file-copy bursts along the distribution chain.',
        indicators: [
          'Vault access attempts prior to authorized release windows',
          'Unexpected bulk download, screen-capture, or print events',
          'Simultaneous custodian logins from distinct geographic zones',
        ],
      },
    ],
  },
  {
    id: 'banking',
    index: '02',
    label: 'Banking',
    sector: 'Financial Services & Digital Payments',
    headline: 'Defending customer accounts and high-velocity financial transactions',
    overview:
      'Modern banking runs around the clock across web portals, mobile apps, and automated payment rails. Attackers combine phishing, credential theft, and rapid automated transfers to drain accounts within minutes. The framework couples identity protection with contextual transaction analysis to detect misuse early.',
    imageSrc: '/src/assets/images/domain_banking_vault_1797490803108.jpg',
    imageAlt:
      'Concentric matte dark-navy titanium security rings surrounding luminous sapphire-glass data blocks and cobalt-to-violet fiber pathways',
    pillars: [
      {
        title: 'Account Details Protection',
        risk: 'Account takeovers frequently begin with quiet reconnaissance—changing a registered phone number, recovery email, or KYC detail—so attackers can intercept verification codes and lock out the genuine account holder.',
        protection:
          'Evaluates every profile and credential update against historical device fingerprints, typing and session patterns, and login geography. High-risk changes are flagged immediately for step-up verification or temporary session hold.',
        indicators: [
          'Login from an unrecognized device paired with immediate profile edits',
          'Repeated failed login attempts across multiple customer accounts',
          'Impossible travel between consecutive authenticated sessions',
        ],
      },
      {
        title: 'Transaction Fraud Detection',
        risk: 'Fraudulent transfers often disguise themselves as slightly elevated routine purchases, rapid split payments designed to bypass static limits, or sudden high-value wires to newly registered beneficiaries.',
        protection:
          'Models each customer’s typical spending rhythm, preferred channels, and transfer intervals. When a transaction departs sharply from established habits, the risk engine scores the deviation and raises a clear alert before settlement completes.',
        indicators: [
          'Rapid succession of transfers to a newly added beneficiary',
          'Sharp spike in transaction value compared to historical baseline',
          'Circular routing or unusual cross-border payment patterns',
        ],
      },
    ],
  },
  {
    id: 'healthcare',
    index: '03',
    label: 'Healthcare',
    sector: 'Clinical Systems & Patient Privacy',
    headline: 'Preserving confidentiality and integrity across clinical data',
    overview:
      'Hospitals and diagnostic laboratories manage deeply personal patient histories alongside time-critical medical reports. Unauthorized disclosure violates patient privacy, while altered diagnostic findings directly endanger clinical care. Intelligent monitoring safeguards both availability and record accuracy without slowing legitimate clinicians.',
    imageSrc: '/src/assets/images/domain_healthcare_shield_1797490802769.jpg',
    imageAlt:
      'Frosted glass geometric medical cross and translucent clinical chart plates cradled inside matte dark-titanium protective orbital rings',
    pillars: [
      {
        title: 'Patient Records Protection',
        risk: 'Electronic health records (EHR) are frequent targets for ransomware disruption, identity theft, and unauthorized insider viewing of restricted patient files across busy multi-department hospital networks.',
        protection:
          'Establishes department- and shift-aware baselines for staff accounts. Unusual chart browsing outside assigned care teams, sudden mass record exports, or rapid file-encryption behavior triggers immediate high-priority alerts.',
        indicators: [
          'Viewing patient charts outside assigned ward or active shift',
          'Abnormally fast sequential opening or exporting of EHR files',
          'Unexpected permission escalation on archival database accounts',
        ],
      },
      {
        title: 'Medical Report Protection',
        risk: 'Laboratory results, imaging summaries, and prescription histories must remain exact once validated. Unapproved post-sign-off revisions or unauthorized sharing compromise both patient safety and legal accountability.',
        protection:
          'Tracks the full lifecycle of every diagnostic document—from lab generation to physician sign-off—flagging unauthorized post-approval edits, mismatched checksums, and suspicious external transfers of confidential reports.',
        indicators: [
          'Modifications attempted after final clinician sign-off',
          'Integrity mismatch between stored report and original hash record',
          'Unusual outbound downloads of completed diagnostic packages',
        ],
      },
    ],
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'ai-threat-prediction',
    index: '01',
    title: 'AI Threat Prediction',
    stage: 'preventive',
    stageLabel: 'Preventive Intelligence',
    summary:
      'Anticipates emerging attack trajectories by recognizing early warning precursors before an incident escalates into a breach.',
    detail:
      'Rather than reacting only after data leaves the perimeter, predictive modeling tracks subtle combinations of failed logins, reconnaissance queries, and off-hour probing to estimate rising exposure across specific accounts or repositories.',
    highlights: [
      'Identifies reconnaissance and credential-probing chains early',
      'Tracks escalating anomaly density around sensitive archives',
      'Highlights accounts showing elevated takeover likelihood',
    ],
    iconName: 'brain-circuit',
  },
  {
    id: 'unauthorized-access-detection',
    index: '02',
    title: 'Unauthorized Access Detection',
    stage: 'detective',
    stageLabel: 'Access Verification',
    summary:
      'Detects policy violations, stolen credentials, and role-boundary drift across both external and insider accounts.',
    detail:
      'Every request to view, edit, or export protected data is evaluated beyond a simple valid password. The system weighs user role, workstation identity, network origin, and active schedule to catch unauthorized entry rapidly.',
    highlights: [
      'Spots privilege misuse and out-of-scope record browsing',
      'Flags concurrent sessions from conflicting locations',
      'Monitors restricted vaults such as exam and registry stores',
    ],
    iconName: 'user-x',
  },
  {
    id: 'risk-analysis',
    index: '03',
    title: 'Risk Analysis',
    stage: 'analytical',
    stageLabel: 'Contextual Scoring',
    summary:
      'Translates complex anomaly signals into clear, prioritized severity levels grounded in asset value and operational context.',
    detail:
      'Not every deviation carries equal danger. An unusual login to a public FAQ portal differs sharply from a midnight export from a land-title database. Contextual risk analysis combines anomaly confidence with data sensitivity so teams focus where impact is highest.',
    highlights: [
      'Weights behavioral deviation against asset criticality',
      'Classifies events into structured Low, Medium, High, and Critical tiers',
      'Produces concise rationale explaining why an event scored high',
    ],
    iconName: 'scale',
  },
  {
    id: 'data-protection',
    index: '04',
    title: 'Data Protection',
    stage: 'protective',
    stageLabel: 'Integrity & Safeguarding',
    summary:
      'Supports encryption verification, integrity checks, and immutable audit trails to keep critical records unaltered and private.',
    detail:
      'Detection works hand in hand with containment readiness. When a severe threat is confirmed, the framework guides protective actions—recommending temporary account locks, preserving tamper-evident logs, and verifying record integrity across protected domains.',
    highlights: [
      'Verifies document integrity against tampering or silent edits',
      'Preserves structured, tamper-evident audit trails for review',
      'Recommends timely access holds to halt active data exfiltration',
    ],
    iconName: 'lock',
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'collection',
    stepNumber: '01',
    title: 'Data Collection & Ingestion',
    shortTitle: 'Data Collection',
    role: 'Entry Point',
    kind: 'process',
    summary:
      'Continuously gathers raw activity logs, authentication records, file-access events, and transaction telemetry from connected institutional systems.',
    inputs: ['User login & session logs', 'Database & vault audit trails', 'Network & payment gateway events'],
    processing:
      'Lightweight collectors read event streams in read-only fashion without disrupting the underlying government, banking, or healthcare application.',
    outputs: ['Unified raw event stream tagged with source identifier and timestamp'],
    domainExamples: {
      government: 'Captures registrar login records and encrypted exam-vault access requests with custodian IDs.',
      banking: 'Ingests mobile app logins, password-reset attempts, and incoming fund-transfer requests.',
      healthcare: 'Collects EHR chart-view events, lab-report uploads, and terminal session timestamps.',
    },
  },
  {
    id: 'preprocessing',
    stepNumber: '02',
    title: 'Preprocessing & Normalization',
    shortTitle: 'Preprocessing',
    role: 'Data Hygiene',
    kind: 'process',
    summary:
      'Cleans raw events by removing noise, resolving duplicate entries, handling missing fields, and converting diverse formats into one standard schema.',
    inputs: ['Heterogeneous raw log records from multiple portals'],
    processing:
      'Standardizes timestamps to UTC, masks sensitive personal values before analytical processing, validates field types, and drops malformed or redundant heartbeat records.',
    outputs: ['Clean, privacy-aware, schema-aligned event records ready for modeling'],
    domainExamples: {
      government: 'Aligns district-level registry timestamps and strips citizen contact details into tokenized IDs.',
      banking: 'Normalizes card, UPI, and wire payload schemas while masking raw account numbers.',
      healthcare: 'Tokenizes patient identifiers so clinical privacy is preserved throughout analytical checks.',
    },
  },
  {
    id: 'features',
    stepNumber: '03',
    title: 'Feature Extraction',
    shortTitle: 'Feature Extraction',
    role: 'Signal Engineering',
    kind: 'process',
    summary:
      'Transforms normalized records into meaningful behavioral attributes that capture timing, frequency, velocity, location, and resource sensitivity.',
    inputs: ['Normalized event records and rolling historical user context'],
    processing:
      'Computes derived indicators such as access velocity over 15 minutes, distance between consecutive logins, deviation from normal shift hours, and ratio of read-to-export actions.',
    outputs: ['Structured feature vectors paired with role and asset sensitivity labels'],
    domainExamples: {
      government: 'Measures hours remaining until scheduled exam release and counts deeds exported per session.',
      banking: 'Calculates transfer amount relative to 90-day average and flags whether the payee is newly added.',
      healthcare: 'Checks whether the accessed patient belongs to the clinician’s active department and shift.',
    },
  },
  {
    id: 'anomaly-model',
    stepNumber: '04a',
    title: 'Anomaly Detection Model',
    shortTitle: 'Anomaly Detection',
    role: 'AI Analysis Branch',
    kind: 'branch',
    summary:
      'Compares each feature vector against normal individual and peer-group baselines to spot unexpected, previously unseen deviations.',
    inputs: ['Behavioral feature vectors and established role baselines'],
    processing:
      'Uses unsupervised outlier-detection logic to quantify how far a session drifts from routine patterns, even without a prior known attack signature.',
    outputs: ['Normalized anomaly deviation score and top contributing factors'],
    domainExamples: {
      government: 'Detects a custodian attempting to browse 140 unrelated land parcels at 02:15 AM.',
      banking: 'Highlights a session originating from an unfamiliar browser and city seconds after a local login.',
      healthcare: 'Flags a lab technician suddenly downloading archived oncology reports outside duty hours.',
    },
  },
  {
    id: 'threat-model',
    stepNumber: '04b',
    title: 'Threat Classification Model',
    shortTitle: 'Threat Classification',
    role: 'AI Analysis Branch',
    kind: 'branch',
    summary:
      'Matches event sequences against learned intrusion patterns such as brute-force logins, privilege escalation, and bulk exfiltration.',
    inputs: ['Feature vectors and short sliding windows of sequential events'],
    processing:
      'Applies supervised classification concepts trained on labeled benign and malicious behavior to categorize likely threat types with confidence indicators.',
    outputs: ['Predicted threat category and classification confidence score'],
    domainExamples: {
      government: 'Recognizes repeated unauthorized decryption retries on a locked examination archive.',
      banking: 'Classifies automated high-speed login attempts across dozens of accounts as credential stuffing.',
      healthcare: 'Identifies rapid sequential file renames and overwrites consistent with ransomware behavior.',
    },
  },
  {
    id: 'fraud-model',
    stepNumber: '04c',
    title: 'Fraud & Pattern Recognition',
    shortTitle: 'Fraud Recognition',
    role: 'AI Analysis Branch',
    kind: 'branch',
    summary:
      'Examines multi-step manipulation sequences across transactions, account edits, and protected document updates.',
    inputs: ['Feature vectors, payee/entity relationships, and recent edit history'],
    processing:
      'Inspects linked changes—such as contact updates followed immediately by high-value transfers or silent post-approval document modifications.',
    outputs: ['Fraud likelihood score and linked sequence evidence'],
    domainExamples: {
      government: 'Spots a land-title ownership edit entered without the preceding supervisor verification step.',
      banking: 'Detects a phone-number change immediately followed by split transfers to a new beneficiary.',
      healthcare: 'Flags a silent alteration to a finalized diagnostic report after clinician sign-off.',
    },
  },
  {
    id: 'decision',
    stepNumber: '05',
    title: 'Risk Scoring & Decision Gate',
    shortTitle: 'Threat Detected?',
    role: 'Decision Gate',
    kind: 'decision',
    summary:
      'Aggregates scores from all three analytical branches with asset sensitivity to decide whether activity is benign or requires security intervention.',
    inputs: ['Anomaly score, threat classification, fraud score, and asset criticality'],
    processing:
      'Computes a weighted composite risk tier (Low, Medium, High, or Critical). Routine low-risk traffic routes to normal archival; elevated risk moves into the alerting pipeline.',
    outputs: ['Binary routing decision (Normal vs. Suspicious) plus severity tier'],
    domainExamples: {
      government: 'Assigns Critical severity to any premature exam-vault access attempt due to peak sensitivity.',
      banking: 'Routes a routine utility payment as Normal while escalating a rapid overseas wire as High.',
      healthcare: 'Approves a scheduled ward round lookup as Normal and escalates bulk chart export as Critical.',
    },
  },
  {
    id: 'baseline-log',
    stepNumber: '06a',
    title: 'Normal Log & Baseline Update',
    shortTitle: 'Log & Update Baseline',
    role: 'Benign Path',
    kind: 'outcome',
    summary:
      'Records verified normal activity cleanly in the audit archive and gradually refines behavioral baselines so legitimate workflow shifts stay accurate.',
    inputs: ['Events cleared as low-risk by the decision gate'],
    processing:
      'Writes an immutable audit entry and periodically refreshes rolling baseline profiles so seasonal or organizational changes do not trigger false alarms.',
    outputs: ['Updated compliance audit record and refreshed baseline profile'],
    domainExamples: {
      government: 'Logs routine daytime parcel verification by an authorized registrar with complete approvals.',
      banking: 'Records an expected monthly transfer from a recognized device to a trusted payee.',
      healthcare: 'Logs a physician reviewing lab results for an actively assigned inpatient during their shift.',
    },
  },
  {
    id: 'alerting',
    stepNumber: '06b',
    title: 'Security Alert Generation',
    shortTitle: 'Security Alerts',
    role: 'Escalation Path',
    kind: 'process',
    summary:
      'Packages correlated suspicious signals into a clear, readable incident alert prioritized by severity for security administrators.',
    inputs: ['High- or medium-risk events with contributing model reasons'],
    processing:
      'Deduplicates overlapping warnings tied to the same session, attaches the exact evidence timeline, and routes the summary to the responsible administrator tier.',
    outputs: ['Structured incident summary with severity, affected asset, and key reasons'],
    domainExamples: {
      government: 'Notifies the examination controller and IT security officer of a premature vault access attempt.',
      banking: 'Alerts the fraud review team with transfer details, device mismatch, and recent profile edits.',
      healthcare: 'Notifies the hospital security officer of unauthorized post-sign-off report modification.',
    },
  },
  {
    id: 'response',
    stepNumber: '07',
    title: 'Incident Response, Protection & Feedback',
    shortTitle: 'Response & Protection',
    role: 'Containment & Loop',
    kind: 'outcome',
    summary:
      'Supports timely containment—such as temporary session hold or record lock—archives tamper-evident proof, and feeds verified outcomes back into model training.',
    inputs: ['Administrator-reviewed alerts and incident verification outcomes'],
    processing:
      'Recommends containment steps, locks affected records pending review, stores the full evidence trail, and returns confirmed true/false-positive labels back to refine the AI analysis layer.',
    outputs: ['Protected records, complete audit trail, and labeled feedback for model improvement'],
    domainExamples: {
      government: 'Suspends compromised custodian credentials, locks the contested land deed, and preserves logs.',
      banking: 'Places a temporary hold on the flagged transfer pending verification and protects account details.',
      healthcare: 'Freezes suspicious export access, verifies report hash integrity, and logs the investigation.',
    },
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Aarav Kulkarni',
    initials: 'AK',
    role: 'Project Lead & System Architecture',
    focus: 'End-to-end security pipeline design, workflow modeling, and risk-scoring specification.',
    email: 'aarav.kulkarni@cs-project.edu',
    accent: 'blue',
  },
  {
    name: 'Meera Subramanian',
    initials: 'MS',
    role: 'Machine Learning & Anomaly Research',
    focus: 'Behavioral baseline concepts, anomaly detection study, and threat classification literature.',
    email: 'meera.subramanian@cs-project.edu',
    accent: 'indigo',
  },
  {
    name: 'Rohan Deshmukh',
    initials: 'RD',
    role: 'Cybersecurity & Domain Analysis',
    focus: 'Government registry, exam security, banking fraud, and healthcare EHR threat scenarios.',
    email: 'rohan.deshmukh@cs-project.edu',
    accent: 'violet',
  },
  {
    name: 'Kavya Nair',
    initials: 'KN',
    role: 'Frontend Interface & Documentation',
    focus: 'Responsive web presentation, interactive workflow visualization, and project thesis preparation.',
    email: 'kavya.nair@cs-project.edu',
    accent: 'sky',
  },
];

export const FACULTY_GUIDE = {
  name: 'Dr. S. Venkatesh Raman',
  initials: 'VR',
  title: 'Associate Professor & Project Guide',
  department: 'Department of Computer Science & Engineering',
  institution: 'Institute of Engineering & Technology',
  email: 'venkatesh.raman@cs-project.edu',
  academicYear: '2026–2027',
};
