import {
  EventProEndpoint,
  EventProRole,
  EventProUserProfile,
  FilterChainRule,
  HttpMethod,
} from '../types/academy';

export const EVENTPRO_PROFILES: EventProUserProfile[] = [
  {
    id: 'anonyme',
    username: '',
    password: '',
    role: 'ANONYME',
    displayName: 'Visiteur Anonyme',
    description: 'Aucun header Authorization envoye. Peut uniquement consulter le catalogue public.',
  },
  {
    id: 'client',
    username: 'camille.client',
    password: 'ClientEventPro2026!',
    role: 'CLIENT',
    displayName: 'Camille Laurent (CLIENT)',
    description: 'Achete des billets, consulte ses reservations et effectue ses paiements.',
  },
  {
    id: 'organisateur',
    username: 'marc.orga',
    password: 'OrgaEventPro2026!',
    role: 'ORGANISATEUR',
    displayName: 'Marc Dubois (ORGANISATEUR)',
    description: 'Cree, modifie, publie des evenements et consulte les statistiques de vente.',
  },
  {
    id: 'agent',
    username: 'nadia.controle',
    password: 'AgentEventPro2026!',
    role: 'AGENT_CONTROLE',
    displayName: 'Nadia Benali (AGENT_CONTROLE)',
    description: 'Scanne et valide les billets a l’entree des salles via le check-in.',
  },
  {
    id: 'admin',
    username: 'karim.admin',
    password: 'AdminEventPro2026!',
    role: 'ADMIN',
    displayName: 'Karim Moreau (ADMIN)',
    description: 'Super-administrateur de la plateforme EventPro avec acces complet.',
  },
];

export const EVENTPRO_ENDPOINTS: EventProEndpoint[] = [
  {
    id: 'get-events',
    method: 'GET',
    path: '/api/v1/events',
    domain: 'Evenements',
    description: 'Lister les evenements publics publies sur EventPro.',
    allowedRoles: ['ANONYME', 'CLIENT', 'ORGANISATEUR', 'AGENT_CONTROLE', 'ADMIN'],
    requiresAuth: false,
    sampleSuccessBody: JSON.stringify(
      {
        content: [
          {
            id: 42,
            title: 'Spring Summit Paris 2026',
            venue: 'Palais des Congres',
            status: 'PUBLISHED',
            availableTickets: 184,
            priceEur: 89.0,
          },
          {
            id: 43,
            title: 'Java Cloud Architecture Day',
            venue: 'La Defense Arena',
            status: 'PUBLISHED',
            availableTickets: 62,
            priceEur: 120.0,
          },
        ],
        totalElements: 2,
      },
      null,
      2
    ),
    businessNote: 'Route publique configuree en permitAll(). Aucun header Authorization requis.',
  },
  {
    id: 'get-event-detail',
    method: 'GET',
    path: '/api/v1/events/42',
    domain: 'Evenements',
    description: 'Consulter la fiche detaillee d’un evenement specifique.',
    allowedRoles: ['ANONYME', 'CLIENT', 'ORGANISATEUR', 'AGENT_CONTROLE', 'ADMIN'],
    requiresAuth: false,
    sampleSuccessBody: JSON.stringify(
      {
        id: 42,
        title: 'Spring Summit Paris 2026',
        description: 'Conference dediee a Spring Boot 3.2 et Spring Security 6.',
        capacity: 500,
        availableTickets: 184,
        organizer: 'marc.orga',
      },
      null,
      2
    ),
    businessNote: 'En cas d’ID inexistant en base, le Controller retournerait 404 Not Found (logique metier, pas securite).',
  },
  {
    id: 'post-events',
    method: 'POST',
    path: '/api/v1/events',
    domain: 'Evenements',
    description: 'Creer un nouvel evenement (statut initial DRAFT).',
    allowedRoles: ['ORGANISATEUR', 'ADMIN'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        title: 'Architecture Microservices Live',
        venue: 'Lyon Convention Center',
        capacity: 300,
        priceEur: 75.0,
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        id: 58,
        title: 'Architecture Microservices Live',
        status: 'DRAFT',
        createdBy: 'marc.orga',
      },
      null,
      2
    ),
    businessNote: 'Reserve aux roles ORGANISATEUR ou ADMIN. Un CLIENT recoit 403 Forbidden.',
  },
  {
    id: 'put-event',
    method: 'PUT',
    path: '/api/v1/events/42',
    domain: 'Evenements',
    description: 'Mettre a jour les informations d’un evenement existant.',
    allowedRoles: ['ORGANISATEUR', 'ADMIN'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        title: 'Spring Summit Paris 2026 — Edition Etendue',
        capacity: 550,
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        id: 42,
        title: 'Spring Summit Paris 2026 — Edition Etendue',
        updated: true,
      },
      null,
      2
    ),
    businessNote: 'La verification d’ownership (l’organisateur est-il proprietaire de l’evenement 42 ?) releve ensuite du service metier.',
  },
  {
    id: 'patch-event-publish',
    method: 'PATCH',
    path: '/api/v1/events/42/publish',
    domain: 'Evenements',
    description: 'Publier un evenement DRAFT pour ouvrir la billetterie.',
    allowedRoles: ['ORGANISATEUR', 'ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        id: 42,
        status: 'PUBLISHED',
        publishedAt: '2026-11-30T11:15:00Z',
      },
      null,
      2
    ),
    businessNote: 'Autorisation HTTP verifiee sur ORGANISATEUR / ADMIN avant verification des regles metier (capacite > 0).',
  },
  {
    id: 'get-event-stats',
    method: 'GET',
    path: '/api/v1/events/42/stats',
    domain: 'Evenements',
    description: 'Consulter les statistiques de remplissage et recettes d’un evenement.',
    allowedRoles: ['ORGANISATEUR', 'ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        eventId: 42,
        soldTickets: 316,
        checkedIn: 204,
        revenueEur: 28124.0,
      },
      null,
      2
    ),
    businessNote: 'Donnees commerciales sensibles : interdites aux clients et agents de controle.',
  },
  {
    id: 'post-reservations',
    method: 'POST',
    path: '/api/v1/reservations',
    domain: 'Reservations',
    description: 'Reserver un ou plusieurs billets pour un evenement.',
    allowedRoles: ['CLIENT'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        eventId: 42,
        quantity: 2,
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        reservationId: 'RES-9041',
        eventId: 42,
        quantity: 2,
        status: 'PENDING_PAYMENT',
        totalEur: 178.0,
      },
      null,
      2
    ),
    businessNote: 'Strictement reserve au role CLIENT selon la matrice EventPro (evenements en rupture -> 409 Conflict metier).',
  },
  {
    id: 'get-my-reservations',
    method: 'GET',
    path: '/api/v1/reservations/me',
    domain: 'Reservations',
    description: 'Consulter la liste de ses propres reservations.',
    allowedRoles: ['CLIENT'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      [
        {
          reservationId: 'RES-9041',
          eventTitle: 'Spring Summit Paris 2026',
          status: 'CONFIRMED',
          ticketCode: 'EVT-42-8831A',
        },
      ],
      null,
      2
    ),
    businessNote: 'Filtre cote service sur le username issu du SecurityContextHolder (prevention BOLA).',
  },
  {
    id: 'delete-reservation',
    method: 'DELETE',
    path: '/api/v1/reservations/9041',
    domain: 'Reservations',
    description: 'Annuler une reservation avant paiement.',
    allowedRoles: ['CLIENT', 'ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        reservationId: 'RES-9041',
        status: 'CANCELLED',
      },
      null,
      2
    ),
    businessNote: 'Le client proprietaire ou un administrateur peut annuler une reservation.',
  },
  {
    id: 'post-payments',
    method: 'POST',
    path: '/api/v1/payments',
    domain: 'Paiements & Remboursements',
    description: 'Valider le paiement d’une reservation et generer les billets.',
    allowedRoles: ['CLIENT'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        reservationId: 'RES-9041',
        paymentMethod: 'CARD_TOKEN_DEMO',
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        paymentId: 'PAY-7712',
        reservationId: 'RES-9041',
        amountEur: 178.0,
        status: 'CAPTURED',
      },
      null,
      2
    ),
    businessNote: 'Strictement reserve au role CLIENT.',
  },
  {
    id: 'get-my-payments',
    method: 'GET',
    path: '/api/v1/payments/me',
    domain: 'Paiements & Remboursements',
    description: 'Consulter l’historique de ses paiements et recus.',
    allowedRoles: ['CLIENT'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      [
        {
          paymentId: 'PAY-7712',
          amountEur: 178.0,
          status: 'CAPTURED',
          paidAt: '2026-11-30T10:02:00Z',
        },
      ],
      null,
      2
    ),
    businessNote: 'Seul le CLIENT accede a son historique de paiement personnel.',
  },
  {
    id: 'post-refund',
    method: 'POST',
    path: '/api/v1/payments/7712/refund',
    domain: 'Paiements & Remboursements',
    description: 'Declencher le remboursement d’un paiement capture.',
    allowedRoles: ['ADMIN'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        reason: 'Annulation exceptionnelle approuvee',
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        paymentId: 'PAY-7712',
        status: 'REFUNDED',
        refundedBy: 'karim.admin',
      },
      null,
      2
    ),
    businessNote: 'Operation financiere critique restreinte a ADMIN.',
  },
  {
    id: 'post-checkin',
    method: 'POST',
    path: '/api/v1/check-in',
    domain: 'Controle Acces',
    description: 'Valider l’entree d’un participant via le code billet.',
    allowedRoles: ['AGENT_CONTROLE', 'ADMIN'],
    requiresAuth: true,
    sampleRequestBody: JSON.stringify(
      {
        ticketCode: 'EVT-42-8831A',
        gate: 'Entree Principale A',
      },
      null,
      2
    ),
    sampleSuccessBody: JSON.stringify(
      {
        ticketCode: 'EVT-42-8831A',
        valid: true,
        holder: 'camille.client',
        checkedInAt: '2026-11-30T18:32:10Z',
      },
      null,
      2
    ),
    businessNote: 'Un billet deja scanne retournerait 409 Conflict en logique metier ; la securite autorise AGENT_CONTROLE ou ADMIN.',
  },
  {
    id: 'get-checkin-validate',
    method: 'GET',
    path: '/api/v1/check-in/validate/EVT-42-8831A',
    domain: 'Controle Acces',
    description: 'Verifier la validite d’un billet sans consommer l’entree.',
    allowedRoles: ['AGENT_CONTROLE', 'ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        ticketCode: 'EVT-42-8831A',
        status: 'VALID_UNUSED',
        eventId: 42,
      },
      null,
      2
    ),
    businessNote: 'Reserve aux agents de controle et administrateurs.',
  },
  {
    id: 'get-admin-dashboard',
    method: 'GET',
    path: '/api/v1/admin/dashboard',
    domain: 'Administration',
    description: 'Tableau de bord global des indicateurs de la plateforme.',
    allowedRoles: ['ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        activeEvents: 14,
        totalUsers: 2480,
        dailyCheckIns: 612,
        refundRatePercent: 1.4,
      },
      null,
      2
    ),
    businessNote: 'Strictement reserve au role ADMIN.',
  },
  {
    id: 'get-auth-me',
    method: 'GET',
    path: '/api/v1/auth/me',
    domain: 'Compte',
    description: 'Recuperer le profil et les authorities de l’utilisateur authentifie.',
    allowedRoles: ['CLIENT', 'ORGANISATEUR', 'AGENT_CONTROLE', 'ADMIN'],
    requiresAuth: true,
    sampleSuccessBody: JSON.stringify(
      {
        username: 'utilisateur',
        authorities: ['ROLE_...'],
        authenticated: true,
      },
      null,
      2
    ),
    businessNote: 'Accessible a tout utilisateur authentifie (authenticated()), refuse aux anonymes (401).',
  },
];

export const DEFAULT_FILTER_CHAIN_RULES: FilterChainRule[] = [
  {
    id: 'rule-event-stats',
    method: 'GET',
    pattern: '/api/v1/events/*/stats',
    accessType: 'hasAnyRole',
    roles: ['ORGANISATEUR', 'ADMIN'],
  },
  {
    id: 'rule-public-events',
    method: 'GET',
    pattern: '/api/v1/events/**',
    accessType: 'permitAll',
    roles: [],
  },
  {
    id: 'rule-auth-me',
    method: 'GET',
    pattern: '/api/v1/auth/me',
    accessType: 'authenticated',
    roles: [],
  },
  {
    id: 'rule-org-events',
    method: 'ALL',
    pattern: '/api/v1/events/**',
    accessType: 'hasAnyRole',
    roles: ['ORGANISATEUR', 'ADMIN'],
  },
  {
    id: 'rule-res-delete',
    method: 'DELETE',
    pattern: '/api/v1/reservations/**',
    accessType: 'hasAnyRole',
    roles: ['CLIENT', 'ADMIN'],
  },
  {
    id: 'rule-res-client',
    method: 'ALL',
    pattern: '/api/v1/reservations/**',
    accessType: 'hasRole',
    roles: ['CLIENT'],
  },
  {
    id: 'rule-refund-admin',
    method: 'POST',
    pattern: '/api/v1/payments/*/refund',
    accessType: 'hasRole',
    roles: ['ADMIN'],
  },
  {
    id: 'rule-pay-client',
    method: 'ALL',
    pattern: '/api/v1/payments/**',
    accessType: 'hasRole',
    roles: ['CLIENT'],
  },
  {
    id: 'rule-checkin',
    method: 'ALL',
    pattern: '/api/v1/check-in/**',
    accessType: 'hasAnyRole',
    roles: ['AGENT_CONTROLE', 'ADMIN'],
  },
  {
    id: 'rule-admin',
    method: 'ALL',
    pattern: '/api/v1/admin/**',
    accessType: 'hasRole',
    roles: ['ADMIN'],
  },
  {
    id: 'rule-fallback',
    method: 'ALL',
    pattern: '/**',
    accessType: 'authenticated',
    roles: [],
  },
];

export function matchAntPattern(pattern: string, path: string): boolean {
  if (pattern === '/**') return true;
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '::DOUBLE_STAR::')
    .replace(/\*/g, '[^/]+')
    .replace(/::DOUBLE_STAR::/g, '.*');
  const regex = new RegExp(`^${escaped}$`);
  if (regex.test(path)) return true;
  // Also allow /api/v1/events/** to match /api/v1/events
  if (pattern.endsWith('/**')) {
    const base = pattern.slice(0, -3);
    if (path === base) return true;
  }
  return false;
}

export interface EventRecord {
  id: number;
  title: string;
  venue: string;
  capacity: number;
  availableTickets: number;
  priceEur: number;
  status: 'DRAFT' | 'PUBLISHED';
  organizer: string;
}

export interface ReservationRecord {
  reservationId: string;
  eventId: number;
  eventTitle: string;
  owner: string;
  quantity: number;
  totalEur: number;
  status: 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED';
  ticketCode: string;
}

export interface PaymentRecord {
  paymentId: string;
  reservationId: string;
  owner: string;
  amountEur: number;
  status: 'CAPTURED' | 'REFUNDED';
  paidAt: string;
}

export interface TicketRecord {
  ticketCode: string;
  eventId: number;
  holder: string;
  status: 'VALID_UNUSED' | 'CHECKED_IN';
  checkedInAt: string | null;
}

export interface EventProDatabaseState {
  events: EventRecord[];
  reservations: ReservationRecord[];
  payments: PaymentRecord[];
  tickets: TicketRecord[];
  nextEventId: number;
  nextReservationNum: number;
  nextPaymentNum: number;
}

export function createInitialEventProDatabase(): EventProDatabaseState {
  return {
    events: [
      {
        id: 42,
        title: 'Spring Summit Paris 2026',
        venue: 'Palais des Congres',
        capacity: 500,
        availableTickets: 184,
        priceEur: 89.0,
        status: 'PUBLISHED',
        organizer: 'marc.orga',
      },
      {
        id: 43,
        title: 'Java Cloud Architecture Day',
        venue: 'La Defense Arena',
        capacity: 250,
        availableTickets: 62,
        priceEur: 120.0,
        status: 'PUBLISHED',
        organizer: 'marc.orga',
      },
    ],
    reservations: [
      {
        reservationId: 'RES-9041',
        eventId: 42,
        eventTitle: 'Spring Summit Paris 2026',
        owner: 'camille.client',
        quantity: 2,
        totalEur: 178.0,
        status: 'CONFIRMED',
        ticketCode: 'EVT-42-8831A',
      },
    ],
    payments: [
      {
        paymentId: 'PAY-7712',
        reservationId: 'RES-9041',
        owner: 'camille.client',
        amountEur: 178.0,
        status: 'CAPTURED',
        paidAt: '2026-11-30T10:02:00Z',
      },
    ],
    tickets: [
      {
        ticketCode: 'EVT-42-8831A',
        eventId: 42,
        holder: 'camille.client',
        status: 'VALID_UNUSED',
        checkedInAt: null,
      },
    ],
    nextEventId: 58,
    nextReservationNum: 9042,
    nextPaymentNum: 7713,
  };
}

import type { DatabaseQueryTrace, ServerSimulationMode } from '../types/academy';

export interface PolicyEvaluationResult {
  matchedRule: FilterChainRule | null;
  matchedRuleIndex: number;
  authenticated: boolean;
  principal: string | null;
  role: EventProRole;
  statusCode: 200 | 201 | 401 | 403 | 404 | 409 | 503;
  statusText: string;
  decisionReason: string;
  filterTrace: Array<{
    filter: string;
    outcome: 'PASS' | 'AUTHENTICATED' | 'SKIP' | 'FAIL_401' | 'FAIL_403' | 'FAIL_DB' | 'ALLOW';
    detail: string;
  }>;
  dbTraces: DatabaseQueryTrace[];
  nextDbState?: EventProDatabaseState;
  latencyMs: number;
  responseBody: string;
  responseHeaders: Record<string, string>;
}

function safeParseJsonObject(raw?: string): Record<string, unknown> {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function evaluateEventProRequest(params: {
  method: HttpMethod;
  path: string;
  authHeader: string;
  rules: FilterChainRule[];
  endpointMeta?: EventProEndpoint;
  dbState?: EventProDatabaseState;
  serverMode?: ServerSimulationMode;
  requestBody?: string;
}): PolicyEvaluationResult {
  const {
    method,
    path,
    authHeader,
    rules,
    endpointMeta,
    dbState = createInitialEventProDatabase(),
    serverMode = 'nominal',
    requestBody,
  } = params;
  const timestamp = new Date().toISOString();
  const dbTraces: DatabaseQueryTrace[] = [];

  // Step 1: Parse Basic Auth Header
  let authenticated = false;
  let principal: string | null = null;
  let role: EventProRole = 'ANONYME';
  let invalidCredentials = false;
  let credentialErrorReason = '';
  let attemptedUsername = '';

  const trimmedAuth = authHeader.trim();
  if (trimmedAuth.length > 0) {
    if (!trimmedAuth.startsWith('Basic ')) {
      invalidCredentials = true;
      credentialErrorReason = 'Schema Authorization invalide : "Basic <base64>" attendu.';
    } else {
      const b64 = trimmedAuth.slice(6).trim();
      try {
        const decoded = atob(b64);
        const colonIdx = decoded.indexOf(':');
        if (colonIdx === -1) {
          invalidCredentials = true;
          credentialErrorReason = 'Format Base64 invalide : separateur ":" manquant entre username et password.';
        } else {
          const user = decoded.slice(0, colonIdx);
          const pass = decoded.slice(colonIdx + 1);
          attemptedUsername = user;

          if (serverMode === 'db_down_503') {
            dbTraces.push({
              engine: 'PostgreSQL 16 (EventPro DB)',
              operation: 'ERROR',
              sql: 'SELECT u.id, u.username, u.password_hash, r.name FROM users u WHERE u.username = ?',
              params: [user || '(vide)'],
              rowCount: 0,
              executionMs: 500,
              note: 'PSQLException: Connection to localhost:5432 refused (pool HikariCP sature / BDD coupee).',
            });

            return {
              matchedRule: null,
              matchedRuleIndex: -1,
              authenticated: false,
              principal: null,
              role: 'ANONYME',
              statusCode: 503,
              statusText: 'Service Unavailable',
              decisionReason:
                'DaoAuthenticationProvider ne peut pas joindre PostgreSQL pour verifier l’utilisateur (DataAccessResourceFailureException).',
              filterTrace: [
                {
                  filter: 'DelegatingFilterProxy → FilterChainProxy',
                  outcome: 'PASS',
                  detail: `Selection de la SecurityFilterChain pour ${method} ${path}`,
                },
                {
                  filter: 'BasicAuthenticationFilter → UserDetailsService',
                  outcome: 'FAIL_DB',
                  detail: 'Echec de connexion PostgreSQL lors du chargement de UserDetails.',
                },
              ],
              dbTraces,
              latencyMs: 504,
              responseBody: JSON.stringify(
                {
                  timestamp,
                  status: 503,
                  error: 'Service Unavailable',
                  message: 'Base de donnees PostgreSQL indisponible lors de la verification des identifiants.',
                  path,
                },
                null,
                2
              ),
              responseHeaders: {
                'Content-Type': 'application/json',
                'Retry-After': '15',
              },
            };
          }

          const existingUser = EVENTPRO_PROFILES.find(
            (p) => p.role !== 'ANONYME' && p.username === user
          );

          dbTraces.push({
            engine: 'PostgreSQL 16 (EventPro DB)',
            operation: 'SELECT',
            sql: 'SELECT u.id, u.username, u.password_hash, r.name FROM users u JOIN user_roles ur ON ur.user_id = u.id JOIN roles r ON r.id = ur.role_id WHERE u.username = ?',
            params: [user || '(vide)'],
            rowCount: existingUser ? 1 : 0,
            executionMs: 3.4,
            returnedRecord: existingUser
              ? JSON.stringify({
                  username: existingUser.username,
                  role: `ROLE_${existingUser.role}`,
                  password_hash: '$2a$12$K9xM...hashBCrypt',
                })
              : undefined,
            note: existingUser
              ? `UserDetailsService a charge "${existingUser.username}" depuis PostgreSQL ; BCryptPasswordEncoder compare le mot de passe.`
              : `Aucun compte trouve pour "${user || '(vide)'}" dans la table users.`,
          });

          if (existingUser && existingUser.password === pass) {
            authenticated = true;
            principal = existingUser.username;
            role = existingUser.role;
          } else {
            invalidCredentials = true;
            credentialErrorReason = `Identifiants invalides pour "${user || '(vide)'}" (BadCredentialsException).`;
          }
        }
      } catch {
        invalidCredentials = true;
        credentialErrorReason = 'Chaine Base64 corrompue dans l’en-tete Authorization.';
      }
    }
  }

  const filterTrace: PolicyEvaluationResult['filterTrace'] = [
    {
      filter: 'DelegatingFilterProxy → FilterChainProxy',
      outcome: 'PASS',
      detail: `Selection de la SecurityFilterChain EventPro pour ${method} ${path}`,
    },
    {
      filter: 'CorsFilter',
      outcome: 'PASS',
      detail: 'Origine autorisee par CorsConfigurationSource.',
    },
  ];

  // If invalid Basic credentials were explicitly sent, BasicAuthenticationFilter fails immediately with 401
  if (invalidCredentials) {
    filterTrace.push({
      filter: 'BasicAuthenticationFilter',
      outcome: 'FAIL_401',
      detail: `${credentialErrorReason} Delegation vers RestAuthenticationEntryPoint.`,
    });

    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'DENIED',
      sql: `-- Requete metier sur ${path} NON EXECUTEE`,
      rowCount: 0,
      executionMs: 0,
      note: `Authentification rejetee pour "${attemptedUsername || 'client'}" avant AuthorizationFilter et le Controller.`,
    });

    const errorPayload = {
      timestamp,
      status: 401,
      error: 'Unauthorized',
      message: `Authentification requise : ${credentialErrorReason}`,
      path,
    };

    return {
      matchedRule: null,
      matchedRuleIndex: -1,
      authenticated: false,
      principal: null,
      role: 'ANONYME',
      statusCode: 401,
      statusText: 'Unauthorized',
      decisionReason: credentialErrorReason,
      filterTrace,
      dbTraces,
      latencyMs: 6,
      responseBody: JSON.stringify(errorPayload, null, 2),
      responseHeaders: {
        'Content-Type': 'application/json',
        'WWW-Authenticate': 'Basic realm="EventPro API"',
        'Cache-Control': 'no-store',
      },
    };
  }

  if (authenticated) {
    filterTrace.push({
      filter: 'BasicAuthenticationFilter',
      outcome: 'AUTHENTICATED',
      detail: `DaoAuthenticationProvider a valide "${principal}" (ROLE_${role}). Stocke dans SecurityContextHolder.`,
    });
  } else {
    filterTrace.push({
      filter: 'BasicAuthenticationFilter',
      outcome: 'SKIP',
      detail: 'Aucun header Authorization : la requete continue en tant qu’utilisateur anonyme.',
    });
  }

  filterTrace.push({
    filter: 'ExceptionTranslationFilter',
    outcome: 'PASS',
    detail: 'En attente d’eventuelles exceptions levee par AuthorizationFilter.',
  });

  // Step 2: Evaluate rules strictly first-match-wins
  let matchedRuleIndex = -1;
  let matchedRule: FilterChainRule | null = null;
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    const methodMatch = r.method === 'ALL' || r.method === method;
    if (methodMatch && matchAntPattern(r.pattern, path)) {
      matchedRuleIndex = i;
      matchedRule = r;
      break;
    }
  }

  if (!matchedRule) {
    filterTrace.push({
      filter: 'AuthorizationFilter',
      outcome: authenticated ? 'FAIL_403' : 'FAIL_401',
      detail: 'Aucune regle correspondante trouvee — acces refuse par defaut.',
    });
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'DENIED',
      sql: `-- Requete metier sur ${path} BLOQUEE (aucune regle SecurityFilterChain)`,
      rowCount: 0,
      executionMs: 0,
      note: 'Le Controller n’est pas atteint.',
    });
    const code = authenticated ? 403 : 401;
    return {
      matchedRule: null,
      matchedRuleIndex: -1,
      authenticated,
      principal,
      role,
      statusCode: code,
      statusText: code === 401 ? 'Unauthorized' : 'Forbidden',
      decisionReason: 'Aucune regle SecurityFilterChain ne couvre cet endpoint.',
      filterTrace,
      dbTraces,
      latencyMs: 5,
      responseBody: JSON.stringify(
        {
          timestamp,
          status: code,
          error: code === 401 ? 'Unauthorized' : 'Forbidden',
          message: code === 401 ? 'Authentification requise pour acceder a cette ressource.' : 'Acces refuse.',
          path,
        },
        null,
        2
      ),
      responseHeaders:
        code === 401
          ? { 'Content-Type': 'application/json', 'WWW-Authenticate': 'Basic realm="EventPro API"' }
          : { 'Content-Type': 'application/json' },
    };
  }

  let authorized = false;
  if (matchedRule.accessType === 'permitAll') {
    authorized = true;
  } else if (matchedRule.accessType === 'denyAll') {
    authorized = false;
  } else if (matchedRule.accessType === 'authenticated') {
    authorized = authenticated;
  } else if (matchedRule.accessType === 'hasRole') {
    authorized = authenticated && matchedRule.roles.includes(role);
  } else if (matchedRule.accessType === 'hasAnyRole') {
    authorized = authenticated && matchedRule.roles.includes(role);
  }

  // Not authorized -> 401 if anonymous, 403 if authenticated (BEFORE touching business DB!)
  if (!authorized) {
    if (!authenticated) {
      filterTrace.push({
        filter: 'AuthorizationFilter',
        outcome: 'FAIL_401',
        detail: `Regle #${matchedRuleIndex + 1} exige ${matchedRule.accessType}. Utilisateur anonyme -> ExceptionTranslationFilter -> RestAuthenticationEntryPoint.`,
      });
      dbTraces.push({
        engine: 'PostgreSQL 16 (EventPro DB)',
        operation: 'DENIED',
        sql: `-- 0 requete SQL executee sur ${path}`,
        rowCount: 0,
        executionMs: 0,
        note: 'Protection efficace : la requete anonyme est stoppee dans AuthorizationFilter sans toucher la base de donnees.',
      });
      return {
        matchedRule,
        matchedRuleIndex,
        authenticated: false,
        principal: null,
        role: 'ANONYME',
        statusCode: 401,
        statusText: 'Unauthorized',
        decisionReason: `Regle #${matchedRuleIndex + 1} (${matchedRule.pattern}) refuse les requetes anonymes.`,
        filterTrace,
        dbTraces,
        latencyMs: 4,
        responseBody: JSON.stringify(
          {
            timestamp,
            status: 401,
            error: 'Unauthorized',
            message: 'Authentification HTTP Basic requise pour acceder a cette ressource EventPro.',
            path,
          },
          null,
          2
        ),
        responseHeaders: {
          'Content-Type': 'application/json',
          'WWW-Authenticate': 'Basic realm="EventPro API"',
        },
      };
    }

    filterTrace.push({
      filter: 'AuthorizationFilter',
      outcome: 'FAIL_403',
      detail: `Regle #${matchedRuleIndex + 1} exige [${matchedRule.roles.join(', ') || matchedRule.accessType}] mais l'utilisateur possede ROLE_${role}. ExceptionTranslationFilter -> RestAccessDeniedHandler.`,
    });
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'DENIED',
      sql: `-- Requete metier sur ${path} BLOQUEE avant Controller (403 Forbidden)`,
      rowCount: 0,
      executionMs: 0,
      note: 'AuthorizationFilter leve AccessDeniedException : aucune lecture/ecriture metier en base.',
    });

    return {
      matchedRule,
      matchedRuleIndex,
      authenticated: true,
      principal,
      role,
      statusCode: 403,
      statusText: 'Forbidden',
      decisionReason: `Le role ${role} est authentifie mais ne possede pas les droits requis (${matchedRule.roles.join(' ou ') || matchedRule.accessType}).`,
      filterTrace,
      dbTraces,
      latencyMs: 6,
      responseBody: JSON.stringify(
        {
          timestamp,
          status: 403,
          error: 'Forbidden',
          message: `Acces refuse pour le role ${role} sur ${method} ${path}.`,
          path,
        },
        null,
        2
      ),
      responseHeaders: {
        'Content-Type': 'application/json',
      },
    };
  }

  // Step 3: Spring Security PASSED -> Controller & Repository / Database Execution!
  filterTrace.push({
    filter: 'AuthorizationFilter',
    outcome: 'ALLOW',
    detail: `Regle #${matchedRuleIndex + 1} (${matchedRule.method} ${matchedRule.pattern} -> ${matchedRule.accessType}) satisfaite.`,
  });

  // Handle simulated Database Failure (503) after security filters (e.g. permitAll routes)
  if (serverMode === 'db_down_503') {
    filterTrace.push({
      filter: 'EventPro @RestController → JpaRepository',
      outcome: 'FAIL_DB',
      detail: 'Le Repository tente d’ouvrir une connexion PostgreSQL mais recoit ConnectionRefused.',
    });
    dbTraces.push({
      engine: 'PostgreSQL 16 (EventPro DB)',
      operation: 'ERROR',
      sql: `-- Echec execution SQL pour ${method} ${path}`,
      rowCount: 0,
      executionMs: 500,
      note: 'DataAccessResourceFailureException : le serveur HTTP est sain et Spring Security a autorise la requete, mais la BDD est hors ligne.',
    });

    return {
      matchedRule,
      matchedRuleIndex,
      authenticated,
      principal,
      role,
      statusCode: 503,
      statusText: 'Service Unavailable',
      decisionReason:
        'Spring Security a autorise la requete, mais la base PostgreSQL EventPro est simulee hors ligne (HTTP 503).',
      filterTrace,
      dbTraces,
      latencyMs: 508,
      responseBody: JSON.stringify(
        {
          timestamp,
          status: 503,
          error: 'Service Unavailable',
          message: 'Impossible de joindre la base PostgreSQL EventPro.',
          path,
        },
        null,
        2
      ),
      responseHeaders: {
        'Content-Type': 'application/json',
        'Retry-After': '15',
      },
    };
  }

  // Handle simulated 404 Not Found from Database (after Spring Security passed!)
  if (serverMode === 'not_found_404') {
    filterTrace.push({
      filter: 'EventPro @RestController → Service',
      outcome: 'FAIL_DB',
      detail: 'Spring Security OK, mais la requete SQL retourne 0 ligne (EntityNotFoundException).',
    });
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: `SELECT * FROM eventpro_records WHERE path_ref = ?`,
      params: [path],
      rowCount: 0,
      executionMs: 4.1,
      note: '0 ligne trouvee en PostgreSQL. Ce n’est PAS une erreur de securite (401/403), mais un 404 metier.',
    });

    return {
      matchedRule,
      matchedRuleIndex,
      authenticated,
      principal,
      role,
      statusCode: 404,
      statusText: 'Not Found',
      decisionReason: `Spring Security a autorise l’acces (regle #${matchedRuleIndex + 1}), mais la base de donnees retourne 0 enregistrement -> HTTP 404.`,
      filterTrace,
      dbTraces,
      latencyMs: 11,
      responseBody: JSON.stringify(
        {
          timestamp,
          status: 404,
          error: 'Not Found',
          message: `Ressource introuvable en base de donnees pour ${path}.`,
          path,
        },
        null,
        2
      ),
      responseHeaders: {
        'Content-Type': 'application/json',
      },
    };
  }

  // Handle simulated 409 Business Conflict
  if (serverMode === 'conflict_409') {
    filterTrace.push({
      filter: 'EventPro @RestController → Service',
      outcome: 'FAIL_DB',
      detail: 'Regle de gestion en conflit avec l’etat actuel en BDD (409 Conflict).',
    });
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: `SELECT id, status, available_tickets FROM eventpro_state FOR UPDATE`,
      rowCount: 1,
      executionMs: 5.2,
      returnedRecord: '{"conflict": "ALREADY_PROCESSED_OR_SOLD_OUT"}',
      note: 'Contrainte metier detectee en base (stock epuise, billet deja scanne ou paiement deja rembourse).',
    });

    return {
      matchedRule,
      matchedRuleIndex,
      authenticated,
      principal,
      role,
      statusCode: 409,
      statusText: 'Conflict',
      decisionReason: `Spring Security a autorise la requete, mais la logique metier / BDD rejette l’operation (HTTP 409 Conflict).`,
      filterTrace,
      dbTraces,
      latencyMs: 13,
      responseBody: JSON.stringify(
        {
          timestamp,
          status: 409,
          error: 'Conflict',
          message: 'Conflit d’etat metier en base de donnees (ex: billet deja scanne ou quota atteint).',
          path,
        },
        null,
        2
      ),
      responseHeaders: {
        'Content-Type': 'application/json',
      },
    };
  }

  // Nominal execution against the live in-memory EventPro PostgreSQL state
  const nextDb: EventProDatabaseState = {
    events: dbState.events.map((e) => ({ ...e })),
    reservations: dbState.reservations.map((r) => ({ ...r })),
    payments: dbState.payments.map((p) => ({ ...p })),
    tickets: dbState.tickets.map((t) => ({ ...t })),
    nextEventId: dbState.nextEventId,
    nextReservationNum: dbState.nextReservationNum,
    nextPaymentNum: dbState.nextPaymentNum,
  };

  const parsedInput = safeParseJsonObject(requestBody);
  let statusCode: 200 | 201 | 404 | 409 = 200;
  let statusText = 'OK';
  let body = endpointMeta?.sampleSuccessBody ?? JSON.stringify({ status: 'OK', path, principal }, null, 2);

  if (path === '/api/v1/auth/me' && method === 'GET') {
    body = JSON.stringify(
      {
        username: principal ?? 'anonymousUser',
        authorities: authenticated ? [`ROLE_${role}`] : ['ROLE_ANONYMOUS'],
        authenticated,
        sessionPolicy: 'STATELESS',
      },
      null,
      2
    );
    dbTraces.push({
      engine: 'PostgreSQL 16 (EventPro DB)',
      operation: 'SKIPPED',
      sql: '-- Lecture directe depuis SecurityContextHolder.getContext().getAuthentication()',
      rowCount: 0,
      executionMs: 0.4,
      returnedRecord: body,
      note: 'Aucune requete SQL supplementaire necessaire dans le Controller : l’identite est deja en memoire.',
    });
  } else if (path === '/api/v1/events' && method === 'GET') {
    const published = nextDb.events.filter((e) => e.status === 'PUBLISHED');
    body = JSON.stringify({ content: published, totalElements: published.length }, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: "SELECT id, title, venue, available_tickets, price_eur, status FROM events WHERE status = 'PUBLISHED' ORDER BY id ASC",
      rowCount: published.length,
      executionMs: 4.6,
      returnedRecord: JSON.stringify(published[0] ?? {}),
      note: `Retourne ${published.length} evenement(s) publie(s) depuis la base EventPro.`,
    });
  } else if (path.startsWith('/api/v1/events/') && path.endsWith('/stats') && method === 'GET') {
    const idMatch = path.match(/\/api\/v1\/events\/(\d+)\/stats/);
    const eventId = idMatch ? Number(idMatch[1]) : 42;
    const ev = nextDb.events.find((e) => e.id === eventId);
    if (!ev) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Evenement #${eventId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM events WHERE id = ?',
        params: [String(eventId)],
        rowCount: 0,
        executionMs: 3.1,
        note: 'Evenement absent en base.',
      });
    } else {
      const sold = ev.capacity - ev.availableTickets;
      const checked = nextDb.tickets.filter((t) => t.eventId === ev.id && t.status === 'CHECKED_IN').length;
      const statsObj = {
        eventId: ev.id,
        title: ev.title,
        soldTickets: sold,
        checkedIn: checked,
        revenueEur: Number((sold * ev.priceEur).toFixed(2)),
      };
      body = JSON.stringify(statsObj, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT COUNT(r.id), SUM(r.total_eur) FROM reservations r WHERE r.event_id = ?',
        params: [String(ev.id)],
        rowCount: 1,
        executionMs: 5.8,
        returnedRecord: JSON.stringify(statsObj),
        note: 'Agregation SQL calculee en temps reel sur la table reservations et tickets.',
      });
    }
  } else if (path.startsWith('/api/v1/events/') && path.endsWith('/publish') && method === 'PATCH') {
    const idMatch = path.match(/\/api\/v1\/events\/(\d+)\/publish/);
    const eventId = idMatch ? Number(idMatch[1]) : 42;
    const ev = nextDb.events.find((e) => e.id === eventId);
    if (!ev) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Evenement #${eventId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM events WHERE id = ?',
        params: [String(eventId)],
        rowCount: 0,
        executionMs: 2.9,
        note: `Aucun evenement #${eventId} en base : le Controller retourne HTTP 404 sans executer d'UPDATE.`,
      });
    } else {
      ev.status = 'PUBLISHED';
      const payload = { id: ev.id, title: ev.title, status: ev.status, publishedAt: timestamp };
      body = JSON.stringify(payload, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'UPDATE',
        sql: "UPDATE events SET status = 'PUBLISHED' WHERE id = ? RETURNING id, status",
        params: [String(ev.id)],
        rowCount: 1,
        executionMs: 6.2,
        returnedRecord: JSON.stringify(payload),
        note: `Evenement #${ev.id} passe a PUBLISHED en base PostgreSQL.`,
      });
    }
  } else if (/^\/api\/v1\/events\/\d+$/.test(path) && method === 'GET') {
    const eventId = Number(path.split('/').pop());
    const ev = nextDb.events.find((e) => e.id === eventId);
    if (!ev) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Evenement #${eventId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM events WHERE id = ?',
        params: [String(eventId)],
        rowCount: 0,
        executionMs: 2.8,
        note: 'Aucun enregistrement correspondant en base.',
      });
    } else {
      body = JSON.stringify(ev, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM events WHERE id = ?',
        params: [String(eventId)],
        rowCount: 1,
        executionMs: 3.3,
        returnedRecord: JSON.stringify(ev),
        note: `Fiche complete de l'evenement #${eventId} retournee par PostgreSQL.`,
      });
    }
  } else if (path === '/api/v1/events' && method === 'POST') {
    const newId = nextDb.nextEventId++;
    const title = typeof parsedInput.title === 'string' && parsedInput.title.trim() ? parsedInput.title.trim() : `Nouvel Evenement #${newId}`;
    const venue = typeof parsedInput.venue === 'string' && parsedInput.venue.trim() ? parsedInput.venue.trim() : 'Lyon Convention Center';
    const capacity = typeof parsedInput.capacity === 'number' && parsedInput.capacity > 0 ? parsedInput.capacity : 300;
    const priceEur = typeof parsedInput.priceEur === 'number' && parsedInput.priceEur >= 0 ? parsedInput.priceEur : 75;
    const created: EventRecord = {
      id: newId,
      title,
      venue,
      capacity,
      availableTickets: capacity,
      priceEur,
      status: 'DRAFT',
      organizer: principal ?? 'marc.orga',
    };
    nextDb.events.push(created);
    statusCode = 201;
    statusText = 'Created';
    body = JSON.stringify(created, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'INSERT',
      sql: "INSERT INTO events (id, title, venue, capacity, price_eur, status, organizer) VALUES (?, ?, ?, ?, ?, 'DRAFT', ?) RETURNING *",
      params: [String(newId), title, venue, String(capacity), String(priceEur), created.organizer],
      rowCount: 1,
      executionMs: 8.4,
      returnedRecord: JSON.stringify(created),
      note: `Nouvel evenement #${newId} insere dans la table events (visible dans l’explorateur BDD ci-dessous !).`,
    });
  } else if (/^\/api\/v1\/events\/\d+$/.test(path) && method === 'PUT') {
    const eventId = Number(path.split('/').pop());
    const ev = nextDb.events.find((e) => e.id === eventId);
    if (!ev) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Evenement #${eventId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM events WHERE id = ?',
        params: [String(eventId)],
        rowCount: 0,
        executionMs: 2.7,
        note: `Aucun evenement #${eventId} trouve en base pour la mise a jour.`,
      });
    } else {
      if (typeof parsedInput.title === 'string' && parsedInput.title.trim()) ev.title = parsedInput.title.trim();
      if (typeof parsedInput.capacity === 'number' && parsedInput.capacity > 0) ev.capacity = parsedInput.capacity;
      body = JSON.stringify({ ...ev, updated: true }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'UPDATE',
        sql: 'UPDATE events SET title = ?, capacity = ? WHERE id = ? RETURNING *',
        params: [ev.title, String(ev.capacity), String(ev.id)],
        rowCount: 1,
        executionMs: 6.5,
        returnedRecord: JSON.stringify(ev),
        note: `Evenement #${ev.id} mis a jour en base PostgreSQL.`,
      });
    }
  } else if (path === '/api/v1/reservations' && method === 'POST') {
    const reqEventId = typeof parsedInput.eventId === 'number' ? parsedInput.eventId : 42;
    const qty = typeof parsedInput.quantity === 'number' && parsedInput.quantity > 0 ? parsedInput.quantity : 2;
    const ev = nextDb.events.find((e) => e.id === reqEventId);
    if (!ev) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Evenement #${reqEventId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT id, available_tickets FROM events WHERE id = ?',
        params: [String(reqEventId)],
        rowCount: 0,
        executionMs: 3.0,
        note: `Impossible de reserver : evenement #${reqEventId} introuvable en base.`,
      });
    } else if (ev.availableTickets < qty) {
      statusCode = 409;
      statusText = 'Conflict';
      body = JSON.stringify({ timestamp, status: 409, error: 'Conflict', message: 'Quota de billets insuffisant', path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT id, available_tickets FROM events WHERE id = ? FOR UPDATE',
        params: [String(reqEventId)],
        rowCount: 1,
        executionMs: 4.1,
        returnedRecord: JSON.stringify({ id: ev.id, availableTickets: ev.availableTickets }),
        note: `Conflit metier 409 : stock restant (${ev.availableTickets}) inferieur a la quantite demandee (${qty}).`,
      });
    } else {
      ev.availableTickets -= qty;
      const resNum = nextDb.nextReservationNum++;
      const resId = `RES-${resNum}`;
      const ticketCode = `EVT-${ev.id}-${resNum}B`;
      const resRecord: ReservationRecord = {
        reservationId: resId,
        eventId: ev.id,
        eventTitle: ev.title,
        owner: principal ?? 'camille.client',
        quantity: qty,
        totalEur: Number((qty * ev.priceEur).toFixed(2)),
        status: 'PENDING_PAYMENT',
        ticketCode,
      };
      nextDb.reservations.push(resRecord);
      nextDb.tickets.push({
        ticketCode,
        eventId: ev.id,
        holder: resRecord.owner,
        status: 'VALID_UNUSED',
        checkedInAt: null,
      });
      statusCode = 201;
      statusText = 'Created';
      body = JSON.stringify(resRecord, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'INSERT',
        sql: 'BEGIN; UPDATE events SET available_tickets = available_tickets - ? WHERE id = ?; INSERT INTO reservations (...) VALUES (...); COMMIT;',
        params: [String(qty), String(ev.id), resId],
        rowCount: 1,
        executionMs: 11.2,
        returnedRecord: JSON.stringify(resRecord),
        note: `Transaction SQL validee : reservation ${resId} creee et stock de l'evenement #${ev.id} decremente.`,
      });
    }
  } else if (path === '/api/v1/reservations/me' && method === 'GET') {
    const mine = nextDb.reservations.filter((r) => r.owner === principal);
    body = JSON.stringify(mine, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: 'SELECT * FROM reservations WHERE owner_username = ? ORDER BY reservation_id DESC',
      params: [principal ?? ''],
      rowCount: mine.length,
      executionMs: 3.8,
      returnedRecord: JSON.stringify(mine[0] ?? { message: 'Aucune reservation pour ce compte' }),
      note: 'Filtre BOLA applique sur authentication.getName() issu du SecurityContextHolder.',
    });
  } else if (path.startsWith('/api/v1/reservations/') && method === 'DELETE') {
    const rawId = path.split('/').pop() ?? '';
    const normId = rawId.startsWith('RES-') ? rawId : `RES-${rawId}`;
    const res = nextDb.reservations.find((r) => r.reservationId === normId);
    if (!res) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Reservation ${normId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM reservations WHERE reservation_id = ?',
        params: [normId],
        rowCount: 0,
        executionMs: 2.8,
        note: `Reservation ${normId} absente de PostgreSQL.`,
      });
    } else {
      res.status = 'CANCELLED';
      body = JSON.stringify({ reservationId: res.reservationId, status: res.status }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'UPDATE',
        sql: "UPDATE reservations SET status = 'CANCELLED' WHERE reservation_id = ? RETURNING *",
        params: [res.reservationId],
        rowCount: 1,
        executionMs: 5.4,
        returnedRecord: JSON.stringify(res),
        note: `Reservation ${res.reservationId} marquee CANCELLED en base.`,
      });
    }
  } else if (path === '/api/v1/payments' && method === 'POST') {
    const reqResId = typeof parsedInput.reservationId === 'string' ? parsedInput.reservationId : 'RES-9041';
    const res = nextDb.reservations.find((r) => r.reservationId === reqResId);
    const payNum = nextDb.nextPaymentNum++;
    const payId = `PAY-${payNum}`;
    const amount = res ? res.totalEur : 178.0;
    if (res) res.status = 'CONFIRMED';
    const payment: PaymentRecord = {
      paymentId: payId,
      reservationId: reqResId,
      owner: principal ?? 'camille.client',
      amountEur: amount,
      status: 'CAPTURED',
      paidAt: timestamp,
    };
    nextDb.payments.push(payment);
    statusCode = 201;
    statusText = 'Created';
    body = JSON.stringify(payment, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'INSERT',
      sql: "INSERT INTO payments (payment_id, reservation_id, amount_eur, status) VALUES (?, ?, ?, 'CAPTURED'); UPDATE reservations SET status = 'CONFIRMED' WHERE reservation_id = ?;",
      params: [payId, reqResId, String(amount)],
      rowCount: 1,
      executionMs: 12.6,
      returnedRecord: JSON.stringify(payment),
      note: `Paiement ${payId} capture et reservation confirmee en base.`,
    });
  } else if (path === '/api/v1/payments/me' && method === 'GET') {
    const mine = nextDb.payments.filter((p) => p.owner === principal);
    body = JSON.stringify(mine, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: 'SELECT * FROM payments WHERE owner_username = ? ORDER BY paid_at DESC',
      params: [principal ?? ''],
      rowCount: mine.length,
      executionMs: 3.9,
      returnedRecord: JSON.stringify(mine[0] ?? { message: 'Aucun paiement pour ce compte' }),
      note: 'Historique filtre par proprietaire authentifie.',
    });
  } else if (path.startsWith('/api/v1/payments/') && path.endsWith('/refund') && method === 'POST') {
    const match = path.match(/\/api\/v1\/payments\/([^/]+)\/refund/);
    const rawId = match?.[1] ?? '7712';
    const normId = rawId.startsWith('PAY-') ? rawId : `PAY-${rawId}`;
    const pay = nextDb.payments.find((p) => p.paymentId === normId);
    if (!pay) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Paiement ${normId} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT * FROM payments WHERE payment_id = ?',
        params: [normId],
        rowCount: 0,
        executionMs: 2.9,
        note: `Paiement ${normId} introuvable en base.`,
      });
    } else if (pay.status === 'REFUNDED') {
      statusCode = 409;
      statusText = 'Conflict';
      body = JSON.stringify({ timestamp, status: 409, error: 'Conflict', message: `Le paiement ${normId} a deja ete rembourse.`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT payment_id, status FROM payments WHERE payment_id = ?',
        params: [normId],
        rowCount: 1,
        executionMs: 3.1,
        returnedRecord: JSON.stringify(pay),
        note: 'Conflit metier (409) : le paiement est deja au statut REFUNDED en base.',
      });
    } else {
      pay.status = 'REFUNDED';
      const refundResp = { paymentId: pay.paymentId, status: 'REFUNDED', refundedBy: principal ?? 'karim.admin' };
      body = JSON.stringify(refundResp, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'UPDATE',
        sql: "UPDATE payments SET status = 'REFUNDED' WHERE payment_id = ? RETURNING *",
        params: [pay.paymentId],
        rowCount: 1,
        executionMs: 7.4,
        returnedRecord: JSON.stringify(pay),
        note: `Paiement ${pay.paymentId} rembourse par ADMIN et persiste en base.`,
      });
    }
  } else if (path === '/api/v1/check-in' && method === 'POST') {
    const code = typeof parsedInput.ticketCode === 'string' && parsedInput.ticketCode.trim() ? parsedInput.ticketCode.trim() : 'EVT-42-8831A';
    const ticket = nextDb.tickets.find((t) => t.ticketCode === code);
    if (!ticket) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Billet ${code} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT ticket_code, status FROM tickets WHERE ticket_code = ?',
        params: [code],
        rowCount: 0,
        executionMs: 2.5,
        note: `Billet ${code} introuvable dans la table tickets.`,
      });
    } else if (ticket.status === 'CHECKED_IN') {
      statusCode = 409;
      statusText = 'Conflict';
      body = JSON.stringify({ timestamp, status: 409, error: 'Conflict', message: `Billet ${code} deja valide a ${ticket.checkedInAt}`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT ticket_code, status, checked_in_at FROM tickets WHERE ticket_code = ?',
        params: [code],
        rowCount: 1,
        executionMs: 2.9,
        returnedRecord: JSON.stringify(ticket),
        note: 'Conflit metier 409 : tentative de double scan d’un billet deja entree.',
      });
    } else {
      ticket.status = 'CHECKED_IN';
      ticket.checkedInAt = timestamp;
      const resp = { ticketCode: ticket.ticketCode, valid: true, holder: ticket.holder, checkedInAt: timestamp };
      body = JSON.stringify(resp, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'UPDATE',
        sql: "UPDATE tickets SET status = 'CHECKED_IN', checked_in_at = NOW() WHERE ticket_code = ? RETURNING *",
        params: [code],
        rowCount: 1,
        executionMs: 4.8,
        returnedRecord: JSON.stringify(ticket),
        note: `Billet ${code} valide en base : un deuxieme scan renverra desormais HTTP 409 Conflict !`,
      });
    }
  } else if (path.startsWith('/api/v1/check-in/validate/') && method === 'GET') {
    const code = path.split('/').pop() ?? 'EVT-42-8831A';
    const ticket = nextDb.tickets.find((t) => t.ticketCode === code);
    if (!ticket) {
      statusCode = 404;
      statusText = 'Not Found';
      body = JSON.stringify({ timestamp, status: 404, error: 'Not Found', message: `Billet ${code} introuvable`, path }, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT ticket_code, event_id, holder, status FROM tickets WHERE ticket_code = ?',
        params: [code],
        rowCount: 0,
        executionMs: 2.4,
        note: `Billet ${code} inconnu en base PostgreSQL.`,
      });
    } else {
      body = JSON.stringify(ticket, null, 2);
      dbTraces.push({
        engine: 'Spring Data JPA / Hibernate',
        operation: 'SELECT',
        sql: 'SELECT ticket_code, event_id, holder, status, checked_in_at FROM tickets WHERE ticket_code = ?',
        params: [code],
        rowCount: 1,
        executionMs: 2.6,
        returnedRecord: JSON.stringify(ticket),
        note: 'Lecture seule sans consommer le billet.',
      });
    }
  } else if (path === '/api/v1/admin/dashboard' && method === 'GET') {
    const dash = {
      activeEvents: nextDb.events.length,
      totalReservations: nextDb.reservations.length,
      capturedPayments: nextDb.payments.filter((p) => p.status === 'CAPTURED').length,
      refundedPayments: nextDb.payments.filter((p) => p.status === 'REFUNDED').length,
      checkedInTickets: nextDb.tickets.filter((t) => t.status === 'CHECKED_IN').length,
    };
    body = JSON.stringify(dash, null, 2);
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: 'SELECT COUNT(*) FROM events, reservations, payments, tickets',
      rowCount: 1,
      executionMs: 6.1,
      returnedRecord: JSON.stringify(dash),
      note: 'Indicateurs agreges en direct sur les tables PostgreSQL EventPro.',
    });
  } else {
    dbTraces.push({
      engine: 'Spring Data JPA / Hibernate',
      operation: 'SELECT',
      sql: `-- Requete repository pour ${method} ${path}`,
      rowCount: 1,
      executionMs: 4.5,
      returnedRecord: body,
      note: 'Requete executee par le Controller EventPro.',
    });
  }

  filterTrace.push({
    filter: 'EventPro @RestController → JpaRepository',
    outcome: statusCode >= 400 ? 'FAIL_DB' : 'ALLOW',
    detail:
      statusCode >= 400
        ? `Le Controller retourne HTTP ${statusCode} (${statusText}) suite au resultat SQL.`
        : 'Requete SQL executee avec succes. SecurityContextHolder nettoye apres la reponse.',
  });

  const totalDbMs = dbTraces.reduce((acc, t) => acc + t.executionMs, 0);

  return {
    matchedRule,
    matchedRuleIndex,
    authenticated,
    principal,
    role,
    statusCode,
    statusText,
    decisionReason:
      statusCode >= 400
        ? `Spring Security a autorise la requete (regle #${matchedRuleIndex + 1}), puis la couche Service/BDD a retourne HTTP ${statusCode}.`
        : `Acces autorise par la regle #${matchedRuleIndex + 1} (${matchedRule.accessType}) et traite en base de donnees.`,
    filterTrace,
    dbTraces,
    nextDbState: statusCode < 400 ? nextDb : dbState,
    latencyMs: Math.round(totalDbMs + 4),
    responseBody: body,
    responseHeaders: {
      'Content-Type': 'application/json',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
    },
  };
}

export function generateSecurityFilterChainJava(rules: FilterChainRule[]): string {
  const ruleLines = rules.map((r) => {
    const methodPart = r.method === 'ALL' ? '' : `HttpMethod.${r.method}, `;
    let authPart = '.authenticated()';
    if (r.accessType === 'permitAll') authPart = '.permitAll()';
    else if (r.accessType === 'denyAll') authPart = '.denyAll()';
    else if (r.accessType === 'hasRole') authPart = `.hasRole("${r.roles[0] ?? 'ADMIN'}")`;
    else if (r.accessType === 'hasAnyRole')
      authPart = `.hasAnyRole(${r.roles.map((role) => `"${role}"`).join(', ')})`;

    if (r.pattern === '/**' && r.method === 'ALL') {
      return `                .anyRequest()${authPart}`;
    }
    return `                .requestMatchers(${methodPart}"${r.pattern}")${authPart}`;
  });

  return `@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth
${ruleLines.join('\n')}
            )
            .httpBasic(basic -> basic
                .authenticationEntryPoint(restAuthenticationEntryPoint)
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(restAuthenticationEntryPoint)
                .accessDeniedHandler(restAccessDeniedHandler)
            )
            .build();
    }
}`;
}

export const ENTRYPOINT_AND_HANDLER_JAVA = `// 401 Unauthorized : utilisateur non authentifie ou mauvais identifiants
@Component
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {
    @Override
    public void commence(HttpServletRequest req, HttpServletResponse res,
                         AuthenticationException ex) throws IOException {
        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setHeader("WWW-Authenticate", "Basic realm=\\"EventPro API\\"");
        objectMapper.writeValue(res.getOutputStream(), Map.of(
            "timestamp", Instant.now().toString(),
            "status", 401,
            "error", "Unauthorized",
            "message", ex.getMessage(),
            "path", req.getRequestURI()
        ));
    }
}

// 403 Forbidden : utilisateur authentifie mais role insuffisant
@Component
public class RestAccessDeniedHandler implements AccessDeniedHandler {
    @Override
    public void handle(HttpServletRequest req, HttpServletResponse res,
                       AccessDeniedException ex) throws IOException {
        res.setStatus(HttpServletResponse.SC_FORBIDDEN);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(res.getOutputStream(), Map.of(
            "timestamp", Instant.now().toString(),
            "status", 403,
            "error", "Forbidden",
            "message", "Droits insuffisants pour cette ressource EventPro",
            "path", req.getRequestURI()
        ));
    }
}`;
