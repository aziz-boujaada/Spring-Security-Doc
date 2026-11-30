import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  TerminalSquare,
  Play,
  Lock,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { CHAPTERS, EVENTPRO_LAB_META, ALL_MODULES } from '../data/curriculum';
import { useProgressStore } from '../stores/useProgressStore';

type PreviewScenarioKey = 'public' | 'bad_auth' | 'admin_ok';

const PREVIEW_SCENARIOS: Record<
  PreviewScenarioKey,
  {
    label: string;
    request: string;
    header: string;
    status: string;
    statusColor: string;
    stages: Array<{ name: string; state: 'pass' | 'active' | 'stop'; note: string }>;
    summary: string;
  }
> = {
  public: {
    label: 'GET /api/v1/events (Anonyme)',
    request: 'GET /api/v1/events',
    header: 'Aucun header Authorization',
    status: '200 OK',
    statusColor: 'text-emerald-500',
    stages: [
      { name: 'FilterChainProxy', state: 'pass', note: 'Chaine /api/v1/** selectionnee' },
      { name: 'BasicAuthFilter', state: 'pass', note: 'Header absent -> anonymousUser' },
      { name: 'AuthorizationFilter', state: 'active', note: 'Regle permitAll() validee' },
      { name: 'EventController', state: 'active', note: 'Liste publique retournee' },
    ],
    summary: 'La route publique est explicitement ouverte via permitAll(). Le filtre d’authentification laisse passer l’utilisateur anonyme.',
  },
  bad_auth: {
    label: 'POST /api/v1/events (Mauvais mot de passe)',
    request: 'POST /api/v1/events',
    header: 'Authorization: Basic bWFyYzpmYWxzZQ==',
    status: '401 Unauthorized',
    statusColor: 'text-rose-500',
    stages: [
      { name: 'FilterChainProxy', state: 'pass', note: 'Chaine /api/v1/** selectionnee' },
      { name: 'BasicAuthFilter', state: 'stop', note: 'DaoAuthenticationProvider : echec BCrypt' },
      { name: 'AuthorizationFilter', state: 'stop', note: 'Non atteint (chaine interrompue)' },
      { name: 'EventController', state: 'stop', note: 'Jamais execute' },
    ],
    summary: 'BasicAuthenticationFilter delegue a DaoAuthenticationProvider. PasswordEncoder.matches() echoue -> RestAuthenticationEntryPoint (401 + WWW-Authenticate).',
  },
  admin_ok: {
    label: 'POST /api/v1/events (ORGANISATEUR)',
    request: 'POST /api/v1/events',
    header: 'Authorization: Basic bWFyYy5vcmdhOioqKg==',
    status: '200 OK',
    statusColor: 'text-emerald-500',
    stages: [
      { name: 'FilterChainProxy', state: 'pass', note: 'Chaine /api/v1/** selectionnee' },
      { name: 'BasicAuthFilter', state: 'active', note: 'SecurityContext = ROLE_ORGANISATEUR' },
      { name: 'AuthorizationFilter', state: 'active', note: 'hasAnyRole(ORGANISATEUR, ADMIN) OK' },
      { name: 'EventController', state: 'active', note: 'Evenement cree en statut DRAFT' },
    ],
    summary: 'Identite validee via BCrypt, stockee dans SecurityContextHolder pour la duree de la requete STATELESS, puis autorisee avant le Controller.',
  },
};

export const LandingPage: React.FC = () => {
  const { completedChapters, lastVisitedRoute } = useProgressStore();
  const [previewKey, setPreviewKey] = useState<PreviewScenarioKey>('admin_ok');
  const activePreview = PREVIEW_SCENARIOS[previewKey];

  const hasStarted = completedChapters.length > 0;
  const primaryRoute = hasStarted ? lastVisitedRoute : '/chapitre/fondamentaux';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-20">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span>Spring Security 6</span>
            <span aria-hidden="true">·</span>
            <span>Java 17 & Spring Boot 3.2</span>
            <span aria-hidden="true">·</span>
            <span>Projet EventPro API</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
            Visualisez chaque filtre de Spring Security en action.
          </h1>

          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Une academie interactive pour comprendre de l’interieur comment une requete HTTP traverse{' '}
            <code className="font-mono text-sm text-[#528E2B] dark:text-[#6DB33F]">
              FilterChainProxy
            </code>
            , comment vos identifiants sont verifies et pourquoi une API REST repond 200, 401 ou 403.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={primaryRoute}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#6DB33F] text-slate-950 font-semibold text-sm hover:bg-[#5FA034] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>{hasStarted ? 'Reprendre le parcours' : 'Commencer la formation'}</span>
            </Link>

            <Link
              to="/eventpro-lab"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] text-slate-800 dark:text-slate-200 font-medium text-sm hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
            >
              <TerminalSquare className="w-4 h-4 text-[#6DB33F]" />
              <span>Ouvrir EventPro Security Lab</span>
            </Link>
          </div>
        </div>

        {/* Live Interactive Pipeline Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#232936]">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Apercu du moteur de simulation
                </div>
                <div className="font-mono text-xs font-medium text-slate-900 dark:text-white mt-0.5">
                  {activePreview.request}
                </div>
              </div>
              <span className={`font-mono text-sm font-semibold tabular-nums ${activePreview.statusColor}`}>
                {activePreview.status}
              </span>
            </div>

            {/* Scenario selector buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(PREVIEW_SCENARIOS) as PreviewScenarioKey[]).map((key) => {
                const sc = PREVIEW_SCENARIOS[key];
                const active = previewKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewKey(key)}
                    className={`px-3 py-2 rounded-lg text-left text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>

            {/* Animated Stage Trace */}
            <div className="space-y-2.5">
              {activePreview.stages.map((st, idx) => (
                <motion.div
                  key={`${previewKey}-${st.name}`}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18, delay: idx * 0.05 }}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {st.state === 'stop' ? (
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    ) : st.state === 'active' ? (
                      <Check className="w-4 h-4 text-[#6DB33F] shrink-0" />
                    ) : (
                      <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {st.name}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 text-right truncate">
                    {st.note}
                  </span>
                </motion.div>
              ))}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              {activePreview.summary}
            </p>
          </div>
        </div>
      </section>

      {/* Visual 3-Step Navigation Guide */}
      <section className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 sm:p-6">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4">
          Comment explorer l’academie en 3 etapes simples
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] space-y-1.5">
            <div className="font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              01 · Choisir un chapitre
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Naviguez via le sommaire a gauche ou la barre numerotee en haut de chaque page (01 a 07 + EventPro Lab).
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] space-y-1.5">
            <div className="font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              02 · Piloter les diagrammes
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Avancez etape par etape avec Demarrer / Suivant, changez de scenario (200, 401, 403) et observez les flux animes.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] space-y-1.5">
            <div className="font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              03 · Inspecter contexte &amp; code
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Cliquez sur n’importe quel bloc pour ouvrir son role exact, l’etat du SecurityContext et les lignes Java surlignees a droite.
            </p>
          </div>
        </div>
      </section>

      {/* Curriculum Map */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-[#232936] pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Programme complet de l’academie
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              7 chapitres progressifs et un laboratoire applicatif dedie a l’API de billetterie EventPro.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {completedChapters.length} / {ALL_MODULES.length} modules valides
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CHAPTERS.map((ch) => {
            const done = completedChapters.includes(ch.id);
            return (
              <Link
                key={ch.id}
                to={ch.route}
                className="group rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 hover:border-[#6DB33F]/70 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">
                      Chapitre {ch.number} · {ch.durationMinutes} min
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[#528E2B] dark:text-[#6DB33F] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Termine
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-[#528E2B] dark:group-hover:text-[#6DB33F] transition-colors">
                    {ch.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ch.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{ch.subsections.length} ateliers interactifs</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#6DB33F] transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* EventPro Case Study Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#528E2B] dark:text-[#6DB33F]">
            <Lock className="w-3.5 h-3.5" />
            <span>Cas pratique fil rouge · EventPro API</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {EVENTPRO_LAB_META.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Testez en conditions reelles la matrice de securite d’EventPro : 16 endpoints REST (catalogue public, creation d’evenements, reservations, paiements, remboursements, check-in et administration) confrontes aux 5 profils utilisateurs.
          </p>
          <div className="pt-2">
            <Link
              to="/eventpro-lab"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6DB33F] text-slate-950 font-semibold text-xs hover:bg-[#5FA034] transition-colors whitespace-nowrap"
            >
              <span>Lancer le simulateur de requetes EventPro</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 font-mono text-xs">
          {['ADMIN', 'ORGANISATEUR', 'AGENT_CONTROLE', 'CLIENT', 'ANONYME'].map((role) => (
            <div
              key={role}
              className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-800 dark:text-slate-200"
            >
              ROLE_{role}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
