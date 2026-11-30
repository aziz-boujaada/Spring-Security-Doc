import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  Shield,
  Server,
  Globe,
  Database,
  Cpu,
} from 'lucide-react';
import { PolicyEvaluationResult } from '../../data/eventproData';

/* 1. Chapter 1: Decision Tree 401 vs 403 vs 200 */
export const Decision401vs403Diagram: React.FC<{
  status: 200 | 401 | 403;
  scenarioKey: string;
}> = ({ status, scenarioKey }) => {
  const is401 = status === 401;
  const is403 = status === 403;
  const is200 = status === 200;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 sm:p-5 space-y-3">
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Arbre de decision Spring Security (en temps reel)
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
        {/* Step 1: Request */}
        <div className="rounded-lg border border-[#6DB33F] bg-white dark:bg-[#141821] p-3 text-center">
          <div className="font-mono text-[11px] text-[#528E2B] dark:text-[#6DB33F] font-semibold">
            1. Requete
          </div>
          <div className="text-xs font-medium text-slate-900 dark:text-white mt-0.5">
            POST /events
          </div>
        </div>

        {/* Step 2: Auth Check */}
        <div className="flex flex-col items-center gap-2">
          <div
            className={`w-full rounded-lg border p-3 text-center transition-colors ${
              is401
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                : 'border-emerald-500/60 bg-emerald-50/60 dark:bg-emerald-950/20'
            }`}
          >
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              2. Authentifie ?
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
              {is401 ? 'NON (Qui etes-vous ?)' : 'OUI (Identite prouvee)'}
            </div>
          </div>
          {is401 && (
            <motion.div
              key={`${scenarioKey}-401`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-lg border border-amber-500 bg-amber-500/15 px-3 py-2 text-center font-mono text-xs font-bold text-amber-700 dark:text-amber-300"
            >
              → 401 Unauthorized
            </motion.div>
          )}
        </div>

        <div className="hidden md:flex justify-center">
          <ArrowRight
            className={`w-5 h-5 ${
              is401 ? 'text-slate-300 dark:text-slate-700' : 'text-[#6DB33F]'
            }`}
          />
        </div>

        {/* Step 3: Authz Check */}
        <div className="flex flex-col items-center gap-2">
          <div
            className={`w-full rounded-lg border p-3 text-center transition-colors ${
              is401
                ? 'border-slate-200 dark:border-[#232936] bg-white/40 dark:bg-[#10131A] opacity-45'
                : is403
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30'
                  : 'border-emerald-500/60 bg-emerald-50/60 dark:bg-emerald-950/20'
            }`}
          >
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              3. Role autorise ?
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
              {is401
                ? 'Non evalue'
                : is403
                  ? 'NON (CLIENT ≠ ORGA)'
                  : 'OUI (ORGANISATEUR)'}
            </div>
          </div>
          {is403 && (
            <motion.div
              key={`${scenarioKey}-403`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-lg border border-rose-500 bg-rose-500/15 px-3 py-2 text-center font-mono text-xs font-bold text-rose-600 dark:text-rose-400"
            >
              → 403 Forbidden
            </motion.div>
          )}
        </div>

        {/* Step 4: Controller */}
        <div
          className={`rounded-lg border p-3 text-center transition-colors ${
            is200
              ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/25'
              : 'border-slate-200 dark:border-[#232936] bg-white/40 dark:bg-[#10131A] opacity-45'
          }`}
        >
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            4. Controller
          </div>
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {is200 ? '200 OK (Cree)' : 'Non atteint'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Chapter 1: Visual OWASP Defense Layers Diagram */
export const OwaspLayerDiagram: React.FC<{
  attackKey: 'xss' | 'csrf' | 'session_fixation' | 'session_hijacking' | 'bola';
  protectedMode: boolean;
}> = ({ attackKey, protectedMode }) => {
  const layerMap: Record<typeof attackKey, number> = {
    xss: 0,
    csrf: 1,
    session_fixation: 1,
    session_hijacking: 1,
    bola: 3,
  };
  const targetLayer = layerMap[attackKey];

  const layers = [
    { name: '1. Navigateur & DOM', icon: Globe, defense: 'CSP + Echappement' },
    { name: '2. Reseau & Cookies', icon: Lock, defense: 'TLS + HttpOnly + CSRF/STATELESS' },
    { name: '3. Filtres Spring Security', icon: Shield, defense: 'Authentication + Role' },
    { name: '4. Couche Service & BDD', icon: Database, defense: 'Verification proprietaire (Anti-BOLA)' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Couche ciblee par la faille vs point de blocage
        </span>
        <span
          className={`font-mono font-semibold ${
            protectedMode ? 'text-emerald-500' : 'text-rose-500'
          }`}
        >
          {protectedMode ? 'Bloque par la defense' : 'Faille exploitable'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {layers.map((layer, idx) => {
          const Icon = layer.icon;
          const isTarget = idx === targetLayer;
          return (
            <div
              key={layer.name}
              className={`rounded-lg border p-3 transition-all ${
                isTarget
                  ? protectedMode
                    ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500/30'
                  : 'border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] opacity-70'
              }`}
            >
              <div className="flex items-start gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isTarget
                      ? protectedMode
                        ? 'text-emerald-500'
                        : 'text-rose-500'
                      : 'text-slate-400'
                  }`}
                />
                <span className="leading-snug">{layer.name}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {layer.defense}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 3. Chapter 3: First-Match-Wins Rule Funnel Diagram */
export const FirstMatchFunnelDiagram: React.FC<{
  target: string;
  rules: Array<{ label: string; policy: string; matchesTarget: boolean }>;
  resultStatus: number;
}> = ({ target, rules, resultStatus }) => {
  const firstMatchIdx = rules.findIndex((r) => r.matchesTarget);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Parcours d’evaluation (First-Match-Wins) pour{' '}
          <code className="font-mono text-[#528E2B] dark:text-[#6DB33F]">{target}</code>
        </span>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          La premiere regle vraie arrete l’evaluation
        </span>
      </div>

      <div className="space-y-1.5">
        {rules.map((r, idx) => {
          const isWinner = idx === firstMatchIdx;
          const isSkippedAfter = firstMatchIdx !== -1 && idx > firstMatchIdx;
          return (
            <div key={r.label} className="flex items-center gap-2">
              <div
                className={`flex-1 flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
                  isWinner
                    ? resultStatus === 200
                      ? 'border-emerald-500 bg-emerald-500/12 text-slate-900 dark:text-white font-semibold'
                      : 'border-rose-500 bg-rose-500/12 text-slate-900 dark:text-white font-semibold'
                    : isSkippedAfter
                      ? 'border-slate-200/60 dark:border-[#1E232F] bg-white/30 dark:bg-[#0E1117]/40 text-slate-400 opacity-50'
                      : 'border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>
                  #{idx + 1} {r.label}
                </span>
                <span>{r.policy}</span>
              </div>
              <span className="w-24 text-right font-mono text-[11px] shrink-0">
                {isWinner ? (
                  <span className={resultStatus === 200 ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                    MATCH ({resultStatus})
                  </span>
                ) : isSkippedAfter ? (
                  <span className="text-slate-400">Ignore</span>
                ) : (
                  <span className="text-slate-400">Passe</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 4. Chapter 5: BCrypt Encode vs Matches Flow Diagram */
export const BCryptFlowDiagram: React.FC<{
  cost: number;
  salt: string;
  matches: boolean;
}> = ({ cost, salt, matches }) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 sm:p-5 space-y-4">
      <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
        Schema simplifie : Creation du hash vs Verification lors de la connexion
      </div>

      <div className="space-y-3">
        {/* Creation Row */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2 items-center text-xs">
          <div className="md:col-span-2 rounded-lg border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-2.5">
            <div className="text-[11px] text-slate-500">1. Inscription (encode)</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-white">
              Mot de passe + Salt ({salt.slice(0, 8)}…)
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <ArrowRight className="w-4 h-4 text-[#6DB33F]" />
          </div>
          <div className="md:col-span-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-center">
            <div className="font-mono font-semibold text-amber-700 dark:text-amber-300">
              Blowfish x 2^{cost} tours
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              Ralentit le brute force
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <ArrowRight className="w-4 h-4 text-[#6DB33F]" />
          </div>
          <div className="rounded-lg border border-[#6DB33F]/50 bg-[#6DB33F]/10 p-2.5 text-center">
            <div className="font-mono font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              Stocke en BDD
            </div>
            <div className="text-[11px] text-slate-500">$2a${cost}$salt+hash</div>
          </div>
        </div>

        {/* Verification Row */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2 items-center text-xs">
          <div className="md:col-span-2 rounded-lg border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-2.5">
            <div className="text-[11px] text-slate-500">2. Connexion (matches)</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-white">
              Saisie + meme Salt extrait
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <ArrowRight className="w-4 h-4 text-sky-500" />
          </div>
          <div className="md:col-span-2 rounded-lg border border-sky-500/40 bg-sky-500/10 p-2.5 text-center">
            <div className="font-mono font-semibold text-sky-700 dark:text-sky-300">
              Recalcul avec meme cost ({cost})
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              Comparaison temps constant
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <ArrowRight className="w-4 h-4 text-sky-500" />
          </div>
          <div
            className={`rounded-lg border p-2.5 text-center font-mono font-bold ${
              matches
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
            }`}
          >
            {matches ? 'true (OK)' : 'false (401)'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 5. Chapter 6: Stateful vs Stateless Visual Diagram */
export const StatefulVsStatelessDiagram: React.FC<{
  mode: 'STATEFUL' | 'STATELESS';
}> = ({ mode }) => {
  const isStateless = mode === 'STATELESS';
  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-center text-xs">
      <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-3 space-y-1">
        <div className="font-semibold text-slate-900 dark:text-white">Client HTTP</div>
        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {isStateless
            ? 'Envoie Authorization: Basic ... a CHAQUE requete'
            : 'Envoie automatiquement Cookie: JSESSIONID=...'}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <ArrowRight className="w-5 h-5 text-[#6DB33F]" />
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {isStateless ? 'Requete autonome' : 'Identifiant de session'}
        </span>
      </div>

      <div
        className={`rounded-lg border p-3 space-y-1 ${
          isStateless
            ? 'border-[#6DB33F]/50 bg-[#6DB33F]/10'
            : 'border-sky-500/50 bg-sky-500/10'
        }`}
      >
        <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
          <Server className="w-3.5 h-3.5 text-[#6DB33F]" />
          <span>Serveur Spring Boot ({mode})</span>
        </div>
        <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
          {isStateless
            ? 'RAM session : 0 octet · SecurityContext purge apres reponse'
            : 'RAM / Redis : stocke Map<JSESSIONID, SecurityContext>'}
        </div>
      </div>
    </div>
  );
};

/* 6. EventPro Lab: Live Request Pipeline Visualizer (with Server & DB stages) */
export const EventProLivePipelineDiagram: React.FC<{
  result: PolicyEvaluationResult;
}> = ({ result }) => {
  const isSuccess = result.statusCode === 200 || result.statusCode === 201;
  const is401 = result.statusCode === 401;
  const is403 = result.statusCode === 403;
  const is404 = result.statusCode === 404;
  const is409 = result.statusCode === 409;
  const isServerOrDbIssue =
    is404 || is409 || result.statusCode === 503;

  const basicFailed = result.filterTrace.some(
    (t) =>
      t.filter.includes('BasicAuthenticationFilter') &&
      (t.outcome === 'FAIL_401' || t.outcome === 'FAIL_DB')
  );

  const authzBlocked = is401 || is403;
  const lastBusinessDb = result.dbTraces[result.dbTraces.length - 1];
  const dbTouched =
    !authzBlocked &&
    !basicFailed &&
    lastBusinessDb &&
    lastBusinessDb.operation !== 'DENIED';

  const stages = [
    {
      name: 'Client HTTP',
      sub: result.authenticated ? result.principal ?? 'Basic' : 'Anonyme',
      state: 'done' as const,
    },
    {
      name: 'FilterChainProxy',
      sub: 'Chaine /api/v1/**',
      state: 'done' as const,
    },
    {
      name: 'BasicAuthFilter',
      sub: basicFailed
        ? result.statusCode === 503
          ? '503 Panne BDD'
          : '401 BadCredentials'
        : result.authenticated
          ? `ROLE_${result.role}`
          : 'Passe (Anonyme)',
      state: basicFailed ? ('error' as const) : ('done' as const),
    },
    {
      name: 'AuthorizationFilter',
      sub: basicFailed
        ? 'Non atteint'
        : result.matchedRule
          ? `Regle #${result.matchedRuleIndex + 1}`
          : 'Aucune regle',
      state: basicFailed
        ? ('skipped' as const)
        : !authzBlocked
          ? ('done' as const)
          : is401
            ? ('warning' as const)
            : ('error' as const),
    },
    {
      name: 'PostgreSQL DB',
      sub:
        result.statusCode === 503
          ? '503 Refused'
          : authzBlocked || basicFailed
            ? 'Non interrogee'
            : dbTouched
              ? `${lastBusinessDb.operation} (${lastBusinessDb.executionMs}ms)`
              : 'In-Memory',
      state:
        result.statusCode === 503
          ? ('error' as const)
          : authzBlocked || basicFailed
            ? ('skipped' as const)
            : isServerOrDbIssue
              ? ('warning' as const)
              : ('done' as const),
    },
    {
      name: `Serveur (${result.statusCode})`,
      sub: isSuccess
        ? `${result.statusText} JSON`
        : is401
          ? 'WWW-Authenticate'
          : result.statusText,
      state: isSuccess
        ? ('success' as const)
        : is401 || is404 || is409
          ? ('warning' as const)
          : ('error' as const),
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#6DB33F]" />
          <span>Chemin Serveur &amp; Base de donnees EventPro</span>
        </span>
        <span
          className={`font-mono font-semibold tabular-nums ${
            isSuccess
              ? 'text-emerald-600 dark:text-emerald-400'
              : is401 || is404 || is409
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          Verdict : HTTP {result.statusCode} · {result.latencyMs}ms
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 items-stretch">
        {stages.map((st, idx) => {
          const style =
            st.state === 'success' || st.state === 'done'
              ? 'border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/20 text-slate-900 dark:text-white'
              : st.state === 'warning'
                ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/25 text-amber-950 dark:text-amber-100'
                : st.state === 'error'
                  ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/25 text-rose-950 dark:text-rose-100'
                  : 'border-slate-200 dark:border-[#232936] bg-white/40 dark:bg-[#10131A] text-slate-400 opacity-55';

          return (
            <motion.div
              key={`${st.name}-${idx}-${result.statusCode}`}
              initial={{ opacity: 0.5, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, delay: idx * 0.03 }}
              className={`rounded-lg border p-2.5 flex flex-col justify-between ${style}`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className="font-mono text-[11px] font-semibold leading-snug break-words min-w-0">
                  {st.name}
                </span>
                {(st.state === 'success' || st.state === 'done') && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                )}
                {st.state === 'warning' && (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                )}
                {st.state === 'error' && (
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                )}
              </div>
              <div className="font-mono text-[10px] opacity-85 leading-tight break-words mt-1.5">
                {st.sub}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
