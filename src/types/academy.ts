export type ThemeMode = 'dark' | 'light';

export type EventProRole =
  | 'ADMIN'
  | 'ORGANISATEUR'
  | 'AGENT_CONTROLE'
  | 'CLIENT'
  | 'ANONYME';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';

export type NodeStatus = 'idle' | 'active' | 'success' | 'warning' | 'error' | 'skipped';

export interface ComponentDetail {
  id: string;
  name: string;
  javaClass: string;
  packagePath: string;
  category: 'Servlet' | 'Filter' | 'Authentication' | 'Authorization' | 'Context' | 'Endpoint' | 'Client';
  summary: string;
  responsibilities: string[];
  eventProNote?: string;
}

export interface DiagramNodeSpec {
  id: string;
  label: string;
  sublabel?: string;
  category: ComponentDetail['category'];
  position: { x: number; y: number };
  componentId: string;
}

export interface DiagramEdgeSpec {
  id: string;
  source: string;
  target: string;
  sourceHandle?: 's-right' | 's-left' | 's-top' | 's-bottom';
  targetHandle?: 't-left' | 't-right' | 't-top' | 't-bottom';
  label?: string;
  branch?: 'main' | 'auth' | 'error';
}

export interface HttpPayloadSnapshot {
  direction: 'request' | 'internal' | 'response';
  method?: string;
  path?: string;
  statusCode?: number;
  statusText?: string;
  headers: Record<string, string>;
  body?: string;
}

export interface SecurityContextSnapshot {
  authenticated: boolean;
  principal: string | null;
  authorities: string[];
  credentialsCleared: boolean;
  authenticationType: string;
  sessionPolicy: 'STATELESS' | 'IF_REQUIRED';
  note: string;
}

export interface DatabaseQueryTrace {
  engine: 'PostgreSQL 16 (EventPro DB)' | 'Spring Data JPA / Hibernate' | 'HttpSession Store (RAM/Redis)';
  operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SKIPPED' | 'DENIED' | 'ERROR';
  sql: string;
  params?: string[];
  rowCount?: number;
  executionMs: number;
  returnedRecord?: string;
  note: string;
}

export type ServerSimulationMode = 'nominal' | 'not_found_404' | 'conflict_409' | 'db_down_503';

export interface SimulationStep {
  id: string;
  title: string;
  description: string;
  activeNodeIds: string[];
  completedNodeIds: string[];
  errorNodeIds?: string[];
  warningNodeIds?: string[];
  activeEdgeIds: string[];
  componentId: string;
  payload: HttpPayloadSnapshot;
  securityContext: SecurityContextSnapshot;
  databaseTrace?: DatabaseQueryTrace;
  highlightLines: number[];
}

export interface SimulationScenario {
  id: string;
  label: string;
  outcomeType: 'success' | 'warning' | 'error';
  httpStatus: number;
  summary: string;
  steps: SimulationStep[];
}

export interface SimulationDefinition {
  id: string;
  title: string;
  subtitle: string;
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
  alternateView?: {
    label: string;
    defaultLabel: string;
    nodes: DiagramNodeSpec[];
    edges: DiagramEdgeSpec[];
  };
  javaCode: string;
  javaFileName: string;
  scenarios: SimulationScenario[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WhatIfScenario {
  id: string;
  prompt: string;
  consequence: string;
  severity: 'error' | 'warning' | 'info';
  recommendation: string;
}

export interface ChapterSubSection {
  id: string;
  title: string;
}

export interface OfficialReference {
  title: string;
  source: 'Spring Security 6' | 'Spring Boot 3.2' | 'OWASP' | 'RFC 7617' | 'RFC 9110' | 'MDN / Fetch';
  url: string;
  note: string;
}

export interface ConceptGuide {
  definition: string;
  problem: string;
  internalMechanics: string[];
  bestPractices: string[];
  references: OfficialReference[];
}

export interface ChapterMeta {
  id: string;
  number: string;
  slug: string;
  route: string;
  title: string;
  shortTitle: string;
  description: string;
  durationMinutes: number;
  badgeName: string;
  subsections: ChapterSubSection[];
  conceptGuide?: ConceptGuide;
  quizzes: QuizQuestion[];
  whatIfs: WhatIfScenario[];
}

export interface EventProUserProfile {
  id: string;
  username: string;
  password: string;
  role: EventProRole;
  displayName: string;
  description: string;
}

export interface EventProEndpoint {
  id: string;
  method: Exclude<HttpMethod, 'OPTIONS'>;
  path: string;
  domain: 'Evenements' | 'Reservations' | 'Paiements & Remboursements' | 'Controle Acces' | 'Administration' | 'Compte';
  description: string;
  allowedRoles: EventProRole[];
  requiresAuth: boolean;
  sampleRequestBody?: string;
  sampleSuccessBody: string;
  businessNote: string;
}

export type RuleAccessType = 'permitAll' | 'authenticated' | 'hasRole' | 'hasAnyRole' | 'denyAll';

export interface FilterChainRule {
  id: string;
  method: HttpMethod | 'ALL';
  pattern: string;
  accessType: RuleAccessType;
  roles: EventProRole[];
}
