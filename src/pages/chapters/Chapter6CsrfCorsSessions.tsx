import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { ShieldAlert, ShieldCheck, Globe, ArrowRight, Cookie, CheckCircle2, XCircle } from 'lucide-react';
import { StatefulVsStatelessDiagram } from '../../components/diagrams/ChapterDiagrams';

const chapter = CHAPTERS[5];

const CORS_CSRF_JAVA = `@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("http://localhost:4200"));
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    config.setAllowCredentials(false); // HTTP Basic via header

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
}`;

export const Chapter6CsrfCorsSessions: React.FC = () => {
  const { setCustomCodeView, syncStepSnapshot } = useSimulationStore();

  // CSRF Lab state
  const [csrfMode, setCsrfMode] = useState<'vulnerable' | 'synchronizer' | 'stateless_rest'>('synchronizer');

  // CORS Lab state
  const [angularOrigin, setAngularOrigin] = useState('http://localhost:4200');
  const [corsConfiguredInSpring, setCorsConfiguredInSpring] = useState(true);
  const [allowedOriginSetting, setAllowedOriginSetting] = useState('http://localhost:4200');
  const [httpMethodCors, setHttpMethodCors] = useState<'GET' | 'POST'>('POST');

  // Session Lab state
  const [flagHttpOnly, setFlagHttpOnly] = useState(true);
  const [flagSecure, setFlagSecure] = useState(true);
  const [flagSameSite, setFlagSameSite] = useState<'Strict' | 'Lax' | 'None'>('Lax');
  const [sessionId, setSessionId] = useState('JSESS_7A9F21');
  const [sessionAuthenticated, setSessionAuthenticated] = useState(false);
  const [sessionModelTab, setSessionModelTab] = useState<'STATEFUL' | 'STATELESS'>('STATELESS');

  const corsAllowed = corsConfiguredInSpring && angularOrigin === allowedOriginSetting;
  const highlightLines = useMemo(
    () => (corsConfiguredInSpring ? [4, 5, 6, 7] : [1, 2, 10]),
    [corsConfiguredInSpring]
  );

  useEffect(() => {
    setCustomCodeView(CORS_CSRF_JAVA, 'CorsConfigurationSource.java', highlightLines);

    const statusCode = !corsAllowed
      ? corsConfiguredInSpring
        ? 403
        : 401
      : csrfMode === 'synchronizer'
        ? 403
        : csrfMode === 'stateless_rest'
          ? 401
          : 200;

    syncStepSnapshot({
      componentId: !corsAllowed ? 'cors-filter' : 'csrf-filter',
      payload: {
        direction: 'response',
        method: httpMethodCors,
        path: '/api/v1/events',
        statusCode,
        statusText: statusCode === 200 ? 'OK' : statusCode === 401 ? 'Unauthorized' : 'Forbidden',
        headers: {
          Origin: angularOrigin,
          ...(corsAllowed ? { 'Access-Control-Allow-Origin': allowedOriginSetting } : {}),
          'X-CSRF-Mode': csrfMode,
          ...(sessionModelTab === 'STATEFUL'
            ? {
                'Set-Cookie': `JSESSIONID=${sessionId}; Path=/${flagHttpOnly ? '; HttpOnly' : ''}${
                  flagSecure ? '; Secure' : ''
                }; SameSite=${flagSameSite}`,
              }
            : { 'X-Session-Policy': 'STATELESS (aucun cookie)' }),
        },
        body: corsAllowed
          ? `CORS autorise pour ${angularOrigin} | CSRF=${csrfMode}`
          : `CORS bloque par ${corsConfiguredInSpring ? 'origine non autorisee' : 'CorsFilter absent'}`,
      },
      context: {
        authenticated: sessionAuthenticated,
        principal: sessionAuthenticated ? 'camille.client' : null,
        authorities: sessionAuthenticated ? ['ROLE_CLIENT'] : [],
        credentialsCleared: sessionAuthenticated,
        authenticationType: sessionAuthenticated
          ? 'UsernamePasswordAuthenticationToken'
          : 'AnonymousAuthenticationToken',
        sessionPolicy: sessionModelTab === 'STATELESS' ? 'STATELESS' : 'IF_REQUIRED',
        note:
          sessionModelTab === 'STATELESS'
            ? 'Mode STATELESS EventPro : aucun cookie JSESSIONID, CSRF desactive sans risque.'
            : 'Mode STATEFUL : HttpSession active, CsrfFilter obligatoire sur POST/PUT/DELETE.',
      },
      databaseTrace: null,
      highlightLines,
    });
  }, [
    setCustomCodeView,
    syncStepSnapshot,
    corsAllowed,
    corsConfiguredInSpring,
    csrfMode,
    httpMethodCors,
    angularOrigin,
    allowedOriginSetting,
    sessionModelTab,
    sessionId,
    flagHttpOnly,
    flagSecure,
    flagSameSite,
    sessionAuthenticated,
    highlightLines,
  ]);

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Lab 1 : CSRF Lab */}
      <section id="csrf-lab" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            1. CSRF Lab : Site malveillant &amp; Synchronizer Token Pattern
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Un utilisateur est connecte sur une application web avec un cookie <code className="font-mono text-xs">JSESSIONID</code>. Il visite ensuite un site piege <code className="font-mono text-xs">evil-promo.test</code> qui soumet un <code className="font-mono text-xs">POST</code> cache vers EventPro.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'vulnerable', label: 'Stateful sans CSRF (Vulnerable)' },
              { id: 'synchronizer', label: 'Stateful + Synchronizer Token Pattern' },
              { id: 'stateless_rest', label: 'API REST STATELESS (EventPro)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCsrfMode(m.id as typeof csrfMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  csrfMode === m.id
                    ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#4B8325] dark:text-[#6DB33F]'
                    : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] p-4 space-y-2">
              <div className="text-xs font-semibold text-rose-500">Site tiers malveillant</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Declenche un formulaire cache <code className="font-mono">POST /api/v1/payments</code> depuis le navigateur de la victime.
              </p>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {csrfMode === 'stateless_rest'
                  ? 'Le site tiers ne connait pas le header Authorization: Basic.'
                  : 'Le navigateur attache automatiquement Cookie: JSESSIONID=...'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Verification CsrfFilter
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                {csrfMode === 'vulnerable' && (
                  <p className="text-rose-500">Aucun token CSRF verifie !</p>
                )}
                {csrfMode === 'synchronizer' && (
                  <p className="text-emerald-500">
                    Compare le token secret stocke en session avec le header X-XSRF-TOKEN / champ _csrf : ABSENT du site tiers !
                  </p>
                )}
                {csrfMode === 'stateless_rest' && (
                  <p className="text-sky-500">
                    Pas de cookie de session : le navigateur n’envoie aucune preuve d’identite automatiquement.
                  </p>
                )}
              </div>
            </div>

            <div
              className={`rounded-lg border p-4 space-y-2 ${
                csrfMode === 'vulnerable'
                  ? 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20'
                  : 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/20'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                {csrfMode === 'vulnerable' ? (
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                )}
                <span>
                  {csrfMode === 'vulnerable'
                    ? 'Attaque reussie (200 OK non voulu)'
                    : csrfMode === 'synchronizer'
                      ? 'Attaque bloquee (403 Invalid CSRF Token)'
                      : 'Attaque impossible (401 Unauthorized)'}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {csrfMode === 'vulnerable'
                  ? 'Ne desactivez JAMAIS csrf() si votre authentification repose sur des cookies !'
                  : csrfMode === 'synchronizer'
                    ? 'Un site externe ne peut jamais lire le token CSRF genere par votre domaine (Same-Origin Policy).'
                    : 'C’est pourquoi EventPro desactive csrf() en toute securite avec SessionCreationPolicy.STATELESS.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lab 2 : CORS Lab */}
      <section id="cors-lab" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            2. CORS Lab : Angular (:4200) → Spring Boot (:8080)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            CORS est une politique appliquee par le <strong>navigateur</strong> (et non par Spring Boot seul) lorsque le front et l’API ont des origines differentes.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Origine du Frontend (Header Origin)
              </label>
              <select
                value={angularOrigin}
                onChange={(e) => setAngularOrigin(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs"
              >
                <option value="http://localhost:4200">http://localhost:4200 (Angular dev)</option>
                <option value="https://app.eventpro.fr">https://app.eventpro.fr (Prod)</option>
                <option value="https://site-inconnu.test">https://site-inconnu.test (Tiers)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Methode HTTP envoyee
              </label>
              <div className="flex gap-2">
                {(['GET', 'POST'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setHttpMethodCors(m)}
                    className={`flex-1 py-2 rounded-lg font-mono text-xs border cursor-pointer ${
                      httpMethodCors === m
                        ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F] font-semibold'
                        : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Configuration Spring <code className="font-mono">http.cors()</code>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCorsConfiguredInSpring(!corsConfiguredInSpring)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                    corsConfiguredInSpring
                      ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F]'
                      : 'border-rose-500/50 bg-rose-500/10 text-rose-500'
                  }`}
                >
                  {corsConfiguredInSpring ? 'CorsFilter : ACTIF' : 'CorsFilter : ABSENT'}
                </button>
              </div>
            </div>
          </div>

          {corsConfiguredInSpring && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Origine autorisee cote Spring (<code className="font-mono">setAllowedOrigins</code>) :
              </span>
              {['http://localhost:4200', 'https://app.eventpro.fr'].map((orig) => (
                <button
                  key={orig}
                  type="button"
                  onClick={() => setAllowedOriginSetting(orig)}
                  className={`px-2.5 py-1 rounded font-mono cursor-pointer border ${
                    allowedOriginSetting === orig
                      ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-[#528E2B] dark:text-[#6DB33F]'
                      : 'border-slate-200 dark:border-[#262C3A] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {orig}
                </button>
              ))}
            </div>
          )}

          {/* Browser Preflight Trace */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center pt-2">
            <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Globe className="w-3.5 h-3.5 text-sky-500" />
                <span>1. Requete Preflight du navigateur</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {httpMethodCors === 'POST'
                  ? `OPTIONS /api/v1/events\nOrigin: ${angularOrigin}\nAccess-Control-Request-Headers: authorization`
                  : `GET /api/v1/events\nOrigin: ${angularOrigin}`}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <ArrowRight className="w-3.5 h-3.5 text-[#6DB33F]" />
                <span>2. Reponse Spring CorsFilter</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {corsAllowed
                  ? `200 OK\nAccess-Control-Allow-Origin: ${allowedOriginSetting}\nAccess-Control-Allow-Methods: GET, POST, ...`
                  : !corsConfiguredInSpring
                    ? '401 Unauthorized (CorsFilter absent -> preflight OPTIONS refuse par AuthorizationFilter !)'
                    : '403 Invalid CORS request (Origin non autorisee)'}
              </div>
            </div>

            <div
              className={`rounded-lg border p-3.5 space-y-1 ${
                corsAllowed
                  ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/20'
                  : 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {corsAllowed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500" />
                )}
                <span>3. Decision du navigateur</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {corsAllowed
                  ? 'Le navigateur autorise Angular a lire la reponse JSON d’EventPro.'
                  : 'CORS Error : le navigateur bloque l’acces a la reponse pour proteger l’utilisateur.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lab 3 : Session Lab & Stateful vs Stateless */}
      <section id="session-lab" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Session Lab : JSESSIONID, Cookie Flags &amp; Stateful vs Stateless
        </h2>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Cookie className="w-4 h-4 text-[#6DB33F]" />
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Cycle de vie de HttpSession &amp; Prevention Session Fixation
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  // Regenerate session ID on login to prevent session fixation!
                  setSessionId(`JSESS_${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
                  setSessionAuthenticated(true);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#6DB33F] text-slate-950 hover:bg-[#5FA034] cursor-pointer"
              >
                Simuler Login (migrateSession)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionId('INVALIDE (supprime)');
                  setSessionAuthenticated(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#262C3A] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Simuler Logout (invalidate)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={flagHttpOnly}
                onChange={() => setFlagHttpOnly(!flagHttpOnly)}
                className="accent-[#6DB33F]"
              />
              <span className="font-mono">HttpOnly</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={flagSecure}
                onChange={() => setFlagSecure(!flagSecure)}
                className="accent-[#6DB33F]"
              />
              <span className="font-mono">Secure</span>
            </label>
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-slate-500">SameSite=</span>
              {(['Strict', 'Lax', 'None'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFlagSameSite(s)}
                  className={`px-2 py-0.5 rounded font-mono border cursor-pointer ${
                    flagSameSite === s
                      ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F]'
                      : 'border-slate-200 dark:border-[#262C3A]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="font-mono text-xs p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] space-y-1">
            <div>
              Set-Cookie: JSESSIONID={sessionId}; Path=/
              {flagHttpOnly ? '; HttpOnly' : ''}
              {flagSecure ? '; Secure' : ''}; SameSite={flagSameSite}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Etat : {sessionAuthenticated ? 'Session authentifiee (ID regenere contre Session Fixation)' : 'Aucune session active'}
              {!flagHttpOnly ? ' · Attention : lisible via document.cookie (risque XSS) !' : ''}
            </div>
          </div>

          {/* Stateful vs Stateless Comparator */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#232936] space-y-3">
            <div className="flex items-center gap-2">
              {(['STATELESS', 'STATEFUL'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSessionModelTab(mode)}
                  className={`px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold border cursor-pointer ${
                    sessionModelTab === mode
                      ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F]'
                      : 'border-slate-200 dark:border-[#262C3A] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {sessionModelTab === 'STATELESS'
                ? 'STATELESS (EventPro API) : Aucun etat stocke sur le serveur, aucun cookie JSESSIONID, scalabilite horizontale immediate, authentification explicite a chaque requete (HTTP Basic ou Bearer JWT), CSRF non necessaire.'
                : 'STATEFUL (Applications Web MVC) : HttpSession conservee en memoire serveur (ou Redis), identifiee par cookie JSESSIONID. L’utilisateur ne renvoie pas ses identifiants a chaque clic, mais la protection CSRF est indispensable.'}
            </p>
            <StatefulVsStatelessDiagram mode={sessionModelTab} />
          </div>
        </div>

        <JavaCodePanel
          code={CORS_CSRF_JAVA}
          fileName="CorsConfigurationSource.java"
          highlightLines={highlightLines}
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/chapitre/form-login"
        nextChapterLabel="Chapitre 07 : Form Login"
      />
    </div>
  );
};
