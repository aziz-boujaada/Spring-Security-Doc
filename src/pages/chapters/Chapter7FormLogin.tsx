import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { FORM_LOGIN_SIMULATION } from '../../data/simulations';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { SimulationPlayer } from '../../components/simulation/SimulationPlayer';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { Info, CheckCircle2, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';

const chapter = CHAPTERS[6];

type StrategyMode = 'form' | 'basic';
type AuthStateMode = 'anonymous' | 'authenticated';
type ActionMode = 'get_dashboard' | 'post_logout_csrf' | 'post_logout_nocsrf';

export const Chapter7FormLogin: React.FC = () => {
  const liveHighlightLines = useSimulationStore((s) => s.liveHighlightLines);
  const syncStepSnapshot = useSimulationStore((s) => s.syncStepSnapshot);

  const [strategy, setStrategy] = useState<StrategyMode>('form');
  const [authState, setAuthState] = useState<AuthStateMode>('anonymous');
  const [action, setAction] = useState<ActionMode>('get_dashboard');
  const [playgroundLines, setPlaygroundLines] = useState<number[] | null>(null);

  const simOutput = useMemo(() => {
    const isAuthed = authState === 'authenticated';
    const isLogout = action !== 'get_dashboard';
    const hasCsrf = action === 'post_logout_csrf';

    if (strategy === 'form') {
      if (!isAuthed) {
        return {
          status: 302,
          statusText: 'Found (Redirect)',
          outcome: 'warning' as const,
          headers: {
            Location: 'http://localhost:8080/login',
            'Cache-Control': 'no-cache, no-store, max-age=0',
          },
          body: '<!-- Redirection HTML vers le formulaire /login -->',
          detail:
            'En Form Login, une requete anonyme sur une route protegee ne renvoie pas 401 JSON : LoginUrlAuthenticationEntryPoint redirige le navigateur (302) vers /login.',
          componentId: 'default-login-page-filter',
          lines: [7, 8, 10, 11],
        };
      }

      if (isLogout && !hasCsrf) {
        return {
          status: 403,
          statusText: 'Forbidden (Invalid CSRF)',
          outcome: 'error' as const,
          headers: { 'Content-Type': 'text/html;charset=UTF-8' },
          body: 'Invalid CSRF Token "null" was found on the request parameter "_csrf".',
          detail:
            'CsrfFilter bloque POST /logout sans jeton _csrf valide afin d’empecher un site tiers de deconnecter la victime a son insu (Logout CSRF).',
          componentId: 'csrf-filter',
          lines: [5, 16, 17],
        };
      }

      if (isLogout && hasCsrf) {
        return {
          status: 302,
          statusText: 'Found (Logged out)',
          outcome: 'success' as const,
          headers: {
            Location: '/login?logout=true',
            'Set-Cookie': 'JSESSIONID=; Max-Age=0; Path=/; HttpOnly',
          },
          body: 'HttpSession invalidee, SecurityContext nettoye et cookie JSESSIONID supprime.',
          detail:
            'LogoutFilter valide POST /logout + _csrf, detruit la HttpSession et redirige vers /login?logout=true.',
          componentId: 'logout-filter',
          lines: [16, 17, 18, 19, 20],
        };
      }

      return {
        status: 200,
        statusText: 'OK (HTML)',
        outcome: 'success' as const,
        headers: {
          'Content-Type': 'text/html;charset=UTF-8',
          Cookie: 'JSESSIONID=A93F8E12',
        },
        body: '<html><body><h1>Dashboard Organisateur (marc.orga)</h1></body></html>',
        detail:
          'Le cookie JSESSIONID restaure automatiquement le SecurityContext depuis HttpSession via SecurityContextHolderFilter.',
        componentId: 'controller-endpoint',
        lines: [8, 12],
      };
    }

    // Strategy === 'basic' (EventPro API REST)
    if (!isAuthed) {
      return {
        status: 401,
        statusText: 'Unauthorized',
        outcome: 'warning' as const,
        headers: {
          'Content-Type': 'application/json',
          'WWW-Authenticate': 'Basic realm="EventPro API"',
        },
        body: '{"status": 401, "error": "Unauthorized", "message": "Authorization Basic requise"}',
        detail:
          'En HTTP Basic STATELESS (EventPro), aucune redirection 302 : RestAuthenticationEntryPoint repond immediatement 401 JSON + WWW-Authenticate.',
        componentId: 'rest-auth-entry-point',
        lines: [6, 8],
      };
    }

    return {
      status: 200,
      statusText: 'OK (JSON)',
      outcome: 'success' as const,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic bWFyYy5vcmdhOk9yZ2EyMDI2',
      },
      body: isLogout
        ? '{"note": "En REST stateless, pas de session serveur : le client cesse simplement d’envoyer Authorization"}'
        : '{"username": "marc.orga", "role": "ROLE_ORGANISATEUR"}',
      detail:
        'Chaque requete envoie Authorization: Basic. Aucun cookie JSESSIONID ni jeton CSRF n’est necessaire.',
      componentId: 'basic-auth-filter',
      lines: [8],
    };
  }, [strategy, authState, action]);

  const applySimulator = (nextStrategy: StrategyMode, nextAuth: AuthStateMode, nextAction: ActionMode) => {
    setStrategy(nextStrategy);
    setAuthState(nextAuth);
    setAction(nextAction);

    // Compute snapshot directly using the upcoming values
    const isAuthed = nextAuth === 'authenticated';
    const isLogout = nextAction !== 'get_dashboard';
    const hasCsrf = nextAction === 'post_logout_csrf';
    const path = isLogout ? '/logout' : '/dashboard';
    const method = isLogout ? 'POST' : 'GET';

    let statusCode = 200;
    let statusText = 'OK';
    let componentId = 'controller-endpoint';
    let headers: Record<string, string> = {};
    let note = '';
    let lines = [8];

    if (nextStrategy === 'form') {
      if (!isAuthed) {
        statusCode = 302;
        statusText = 'Found';
        componentId = 'default-login-page-filter';
        headers = { Location: '/login' };
        note = 'Redirection 302 vers /login (pas de 401 JSON).';
        lines = [7, 8, 10, 11];
      } else if (isLogout && !hasCsrf) {
        statusCode = 403;
        statusText = 'Forbidden';
        componentId = 'csrf-filter';
        headers = { 'X-CSRF-Error': 'Token _csrf manquant' };
        note = 'CsrfFilter bloque POST /logout sans jeton _csrf.';
        lines = [5, 16, 17];
      } else if (isLogout && hasCsrf) {
        statusCode = 302;
        statusText = 'Found';
        componentId = 'logout-filter';
        headers = { Location: '/login?logout=true', 'Set-Cookie': 'JSESSIONID=; Max-Age=0' };
        note = 'LogoutFilter invalide la HttpSession et supprime JSESSIONID.';
        lines = [16, 17, 18, 19, 20];
      } else {
        headers = { Cookie: 'JSESSIONID=A93F8E12' };
        note = 'Session STATEFUL active via cookie JSESSIONID.';
        lines = [8, 12];
      }
    } else if (!isAuthed) {
      statusCode = 401;
      statusText = 'Unauthorized';
      componentId = 'rest-auth-entry-point';
      headers = { 'Content-Type': 'application/json', 'WWW-Authenticate': 'Basic realm="EventPro API"' };
      note = 'HTTP Basic STATELESS renvoie 401 JSON + WWW-Authenticate.';
      lines = [6, 8];
    } else {
      headers = { 'Content-Type': 'application/json', Authorization: 'Basic bWFyYy5vcmdhOk9yZ2EyMDI2' };
      note = 'HTTP Basic STATELESS valide via header Authorization.';
      lines = [8];
    }

    setPlaygroundLines(lines);
    syncStepSnapshot({
      componentId,
      payload: {
        direction: 'response',
        method,
        path,
        statusCode,
        statusText,
        headers,
      },
      context: {
        authenticated: isAuthed && !(nextStrategy === 'form' && isLogout && hasCsrf),
        principal: isAuthed ? 'marc.orga' : null,
        authorities: isAuthed ? ['ROLE_ORGANISATEUR'] : [],
        credentialsCleared: isAuthed,
        authenticationType: isAuthed
          ? 'UsernamePasswordAuthenticationToken (authenticated=true)'
          : 'AnonymousAuthenticationToken',
        sessionPolicy: nextStrategy === 'form' ? 'IF_REQUIRED' : 'STATELESS',
        note,
      },
      databaseTrace: null,
      highlightLines: lines,
    });
  };

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Documentary Notice */}
      <div className="rounded-xl border border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/20 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <span className="font-semibold text-sky-700 dark:text-sky-300">
            Chapitre documentaire uniquement :{' '}
          </span>
          Form Login est explique ici pour maitriser l’architecture web classique de Spring Security (Thymeleaf / sessions). L’API REST <strong>EventPro</strong> n’utilise pas Form Login mais <strong>HTTP Basic Stateless</strong>.
        </div>
      </div>

      {/* Simulation */}
      <section id="form-sim" className="space-y-4 scroll-mt-20">
        <SimulationPlayer
          simulation={FORM_LOGIN_SIMULATION}
          diagramHeightClass="h-[380px] md:h-[430px]"
        />
      </section>

      {/* Filters & Handlers */}
      <section id="handlers-logout" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          DefaultLoginPageGeneratingFilter, Handlers &amp; LogoutFilter
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-2">
            <h3 className="font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              DefaultLoginPageGeneratingFilter
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Lorsque vous ecrivez simplement <code className="font-mono">.formLogin(Customizer.withDefaults())</code>, Spring genere automatiquement une page HTML sur <code className="font-mono">/login</code> avec le champ cache <code className="font-mono">_csrf</code>. Des que vous specifiez <code className="font-mono">.loginPage("/mon-login")</code>, ce filtre s’efface.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-2">
            <h3 className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
              successHandler · failureHandler · LogoutFilter
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              En cas de succes, <code className="font-mono">SavedRequestAwareAuthenticationSuccessHandler</code> redirige vers l’URL protegee initialement demandee. En cas d’echec, <code className="font-mono">failureHandler</code> redirige vers <code className="font-mono">/login?error</code>. Enfin, <code className="font-mono">LogoutFilter</code> intercepte <code className="font-mono">POST /logout</code> (protege par CSRF) pour invalider la session.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Strategy Comparison Lab */}
      <section id="basic-vs-form" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Comparatif interactif : HTTP Basic vs Form Login
        </h2>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                1. Strategie d’authentification
              </div>
              <div className="flex gap-1.5">
                {[
                  { id: 'form' as const, label: 'Form Login (Web)' },
                  { id: 'basic' as const, label: 'HTTP Basic (REST)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applySimulator(opt.id, authState, action)}
                    className={`flex-1 px-2.5 py-2 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap transition-colors ${
                      strategy === opt.id
                        ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#4B8325] dark:text-[#6DB33F]'
                        : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                2. Etat de l’appelant
              </div>
              <div className="flex gap-1.5">
                {[
                  { id: 'anonymous' as const, label: 'Anonyme' },
                  { id: 'authenticated' as const, label: 'marc.orga' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applySimulator(strategy, opt.id, action)}
                    className={`flex-1 px-2.5 py-2 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap transition-colors ${
                      authState === opt.id
                        ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#4B8325] dark:text-[#6DB33F]'
                        : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                3. Requete HTTP envoyee
              </div>
              <select
                value={action}
                onChange={(e) => applySimulator(strategy, authState, e.target.value as ActionMode)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="get_dashboard">GET /dashboard</option>
                <option value="post_logout_csrf">POST /logout (avec _csrf)</option>
                <option value="post_logout_nocsrf">POST /logout (sans _csrf)</option>
              </select>
            </div>
          </div>

          <div
            className={`rounded-lg border p-4 space-y-2.5 ${
              simOutput.outcome === 'success'
                ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/20'
                : simOutput.outcome === 'warning'
                  ? 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20'
                  : 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {simOutput.outcome === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : simOutput.outcome === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500" />
                )}
                <span>
                  HTTP {simOutput.status} {simOutput.statusText}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                <ArrowRight className="w-3 h-3 text-[#6DB33F]" />
                <span>{simOutput.componentId}</span>
              </span>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {simOutput.detail}
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
              <div className="rounded bg-white dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936] p-2.5 font-mono text-[11px] space-y-1">
                {Object.entries(simOutput.headers).map(([k, v]) => (
                  <div key={k} className="break-all">
                    <span className="text-sky-600 dark:text-sky-400">{k}:</span>{' '}
                    <span className="text-slate-700 dark:text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
              <pre className="rounded bg-white dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936] p-2.5 font-mono text-[11px] overflow-x-auto text-slate-700 dark:text-slate-200">
                {simOutput.body}
              </pre>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Critere</th>
                <th className="py-3 px-4 font-semibold text-[#528E2B] dark:text-[#6DB33F]">HTTP Basic (EventPro API)</th>
                <th className="py-3 px-4 font-semibold">Form Login (Documentaire)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
              {[
                { k: 'Transport des identifiants', basic: 'Header Authorization: Basic <base64> a chaque requete', form: 'POST /login en form-urlencoded une seule fois' },
                { k: 'Gestion d’etat', basic: 'STATELESS (aucune HttpSession)', form: 'STATEFUL (HttpSession + cookie JSESSIONID)' },
                { k: 'Filtre principal', basic: 'BasicAuthenticationFilter', form: 'UsernamePasswordAuthenticationFilter' },
                { k: 'Reponse si non authentifie', basic: '401 Unauthorized + WWW-Authenticate (JSON)', form: 'Redirection HTTP 302 vers /login (HTML)' },
                { k: 'Protection CSRF', basic: 'Desactivee (pas de cookie auth)', form: 'Obligatoire et active par defaut' },
                { k: 'Cas d’usage ideal', basic: 'API REST stateless / microservices / tests', form: 'Applications web SSR (Thymeleaf, JSP)' },
              ].map((row) => (
                <tr key={row.k} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{row.k}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{row.basic}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.form}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <JavaCodePanel
          code={FORM_LOGIN_SIMULATION.javaCode}
          fileName={FORM_LOGIN_SIMULATION.javaFileName}
          highlightLines={playgroundLines ?? liveHighlightLines}
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/eventpro-lab"
        nextChapterLabel="Passer au EventPro Security Lab"
      />
    </div>
  );
};
