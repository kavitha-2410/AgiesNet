export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'domains'
  | 'features'
  | 'how-it-works'
  | 'contact';

export type DomainId = 'government' | 'banking' | 'healthcare';

export interface NavItem {
  id: PageId;
  label: string;
  href: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  approach: string;
  monitoredInputs: string[];
  threatsAddressed: string[];
  iconName: 'shield-alert' | 'activity' | 'radar' | 'scan-search' | 'bell-ring';
}

export interface DomainPillar {
  title: string;
  risk: string;
  protection: string;
  indicators: string[];
}

export interface DomainSection {
  id: DomainId;
  index: string;
  label: string;
  sector: string;
  headline: string;
  overview: string;
  imageSrc: string;
  imageAlt: string;
  pillars: [DomainPillar, DomainPillar];
}

export type DefenseStageId = 'preventive' | 'detective' | 'analytical' | 'protective';

export interface FeatureItem {
  id: string;
  index: string;
  title: string;
  stage: DefenseStageId;
  stageLabel: string;
  summary: string;
  detail: string;
  highlights: string[];
  iconName: 'brain-circuit' | 'user-x' | 'scale' | 'lock';
}

export interface WorkflowStage {
  id: string;
  stepNumber: string;
  title: string;
  shortTitle: string;
  role: string;
  kind: 'process' | 'branch' | 'decision' | 'outcome';
  summary: string;
  inputs: string[];
  processing: string;
  outputs: string[];
  domainExamples: Record<DomainId, string>;
}

export interface TeamMember {
  name: string;
  initials: string;
  role: string;
  focus: string;
  email: string;
  accent: 'blue' | 'indigo' | 'violet' | 'sky';
}

export type NavigateFn = (page: PageId, anchor?: string) => void;
