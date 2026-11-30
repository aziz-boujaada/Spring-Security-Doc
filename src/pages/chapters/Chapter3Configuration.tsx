import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { CheckCircle2, XCircle, AlertTriangle, Play } from 'lucide-react';
import { EventProRole } from '../../types/academy';
import { FirstMatchFunnelDiagram } from '../../components/diagrams/ChapterDiagrams';

const chapter = CHAPTERS[2];

const SS5_LEGACY_CODE = `// OBSOLETE depuis Spring Security 5.7+ / supprime en 6.0
@Configuration
@EnableWebSecurity
public class LegacySecurityConfig extends WebSecurityConfigurerAdapter {

    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http
            .csrf().disable()
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .and()
            .authorizeRequests()
                .antMatchers(HttpMethod.GET, "/api/v1/events/**").permitAll()
                .antMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            .and()
            .httpBasic();
    }
}`;

type MatcherPolicy = 'permitAll' | 'authenticated' | 'hasRole_ORGANISATEUR' | 'hasAuthority_ROLE_ADMIN';

export const Chapter3Configuration: React.FC = () => {
  const { setCustomCodeView, syncStepSnapshot } = useSimulationStore();

  const [csrfDisabled, setCsrfDisabled] = useState(true);
  const [corsEnabled, setCorsEnabled] = useState(true);
  const [stateless, setStateless] = useState(true);
  const [httpBasicEnabled, setHttpBasicEnabled] = useState(true);
  const [exceptionHandling, setExceptionHandling] = useState(true);

  const [getEventsRule, setGetEventsRule] = useState<MatcherPolicy>('permitAll');
  const [postEventsRule, setPostEventsRule] = useState<MatcherPolicy>('hasRole_ORGANISATEUR');
  const [adminRule, setAdminRule] = useState<MatcherPolicy>('hasAuthority_ROLE_ADMIN');

  const [testTarget, setTestTarget] = useState<'GET /api/v1/events' | 'POST /api/v1/events' | 'GET /api/v1/admin/dashboard'>('POST /api/v1/events');
  const [testRole, setTestRole] = useState<EventProRole>('CLIENT');

  const generatedJava = useMemo(() => {
    const formatPolicy = (p: MatcherPolicy) => {
      if (p === 'permitAll') return '.permitAll()';
      if (p === 'authenticated') return '.authenticated()';
      if (p === 'hasRole_ORGANISATEUR') return '.hasRole("ORGANISATEUR")';
      return '.hasAuthority("ROLE_ADMIN")';
    };

    const lines = [
      '@Configuration',
      '@EnableWebSecurity',
      'public class SecurityConfig {',
      '',
      '    @Bean',
      '    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {',
      '        return http',
      csrfDisabled ? '            .csrf(csrf -> csrf.disable())' : '            .csrf(Customizer.withDefaults())',
      corsEnabled ? '            .cors(Customizer.withDefaults())' : '            // .cors() non active : preflight OPTIONS bloquees',
      stateless
        ? '            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))'
        : '            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))',
      '            .authorizeHttpRequests(auth -> auth',
      `                .requestMatchers(HttpMethod.GET, "/api/v1/events/**")${formatPolicy(getEventsRule)}`,
      `                .requestMatchers(HttpMethod.POST, "/api/v1/events/**")${formatPolicy(postEventsRule)}`,
      `                .requestMatchers("/api/v1/admin/**")${formatPolicy(adminRule)}`,
      '                .anyRequest().authenticated()',
      '            )',
      httpBasicEnabled
        ? '            .httpBasic(Customizer.withDefaults())'
        : '            // .httpBasic() desactive : aucun filtre Basic actif',
      exceptionHandling
        ? '            .exceptionHandling(ex -> ex\n                .authenticationEntryPoint(restAuthenticationEntryPoint)\n                .accessDeniedHandler(restAccessDeniedHandler)\n            )'
        : '            // exceptionHandling par defaut',
      '            .build();',
      '    }',
      '}',
    ];
    return lines.join('\n');
  }, [csrfDisabled, corsEnabled, stateless, httpBasicEnabled, exceptionHandling, getEventsRule, postEventsRule, adminRule]);

  const evalResult = useMemo(() => {
    let policy: MatcherPolicy = getEventsRule;
    if (testTarget === 'POST /api/v1/events') policy = postEventsRule;
    if (testTarget === 'GET /api/v1/admin/dashboard') policy = adminRule;

    const isAuthenticated = testRole !== 'ANONYME';

    // If httpBasic disabled and anonymous or trying to authenticate via Basic
    if (!httpBasicEnabled && isAuthenticated) {
      return {
        status: 401,
        label: '401 Unauthorized (httpBasic desactive)',
        detail:
          'Sans .httpBasic(), BasicAuthenticationFilter est absent de la chaine : les identifiants envoyes sont ignores et l’utilisateur reste anonyme.',
      };
    }

    if (policy === 'permitAll') {
      return {
        status: 200,
        label: '200 OK (Autorise par permitAll)',
        detail: 'La route est ouverte publiquement, quel que soit le role ou l’authentification.',
      };
    }

    if (!isAuthenticated) {
      return {
        status: 401,
        label: exceptionHandling ? '401 JSON (RestAuthenticationEntryPoint)' : '401 Standard',
        detail: 'Route protegee appelee par un visiteur anonyme -> AuthenticationException.',
      };
    }

    if (policy === 'authenticated') {
      return {
        status: 200,
        label: '200 OK (authenticated)',
        detail: `L’utilisateur ${testRole} est authentifie, ce qui suffit pour .authenticated().`,
      };
    }

    if (policy === 'hasRole_ORGANISATEUR') {
      if (testRole === 'ORGANISATEUR') {
        return {
          status: 200,
          label: '200 OK (ROLE_ORGANISATEUR)',
          detail: 'hasRole("ORGANISATEUR") cherche l’authority ROLE_ORGANISATEUR : correspondance validee.',
        };
      }
      return {
        status: 403,
        label: exceptionHandling ? '403 JSON (RestAccessDeniedHandler)' : '403 Standard',
        detail: `Authentifie en tant que ${testRole}, mais hasRole("ORGANISATEUR") exige ROLE_ORGANISATEUR.`,
      };
    }

    if (policy === 'hasAuthority_ROLE_ADMIN') {
      if (testRole === 'ADMIN') {
        return {
          status: 200,
          label: '200 OK (ROLE_ADMIN)',
          detail: 'hasAuthority("ROLE_ADMIN") verifie la chaine exacte "ROLE_ADMIN" : acces accorde.',
        };
      }
      return {
        status: 403,
        label: exceptionHandling ? '403 JSON (RestAccessDeniedHandler)' : '403 Standard',
        detail: `hasAuthority("ROLE_ADMIN") rejette le role ${testRole}.`,
      };
    }

    return { status: 200, label: '200 OK', detail: '' };
  }, [testTarget, testRole, getEventsRule, postEventsRule, adminRule, httpBasicEnabled, exceptionHandling]);

  const activeRuleLines = useMemo(() => {
    const lines = generatedJava.split('\n');
    const matched: number[] = [];
    const targetMarker =
      testTarget === 'GET /api/v1/events'
        ? 'HttpMethod.GET, "/api/v1/events/**"'
        : testTarget === 'POST /api/v1/events'
          ? 'HttpMethod.POST, "/api/v1/events/**"'
          : '"/api/v1/admin/**"';

    lines.forEach((line, idx) => {
      const num = idx + 1;
      if (line.includes(targetMarker)) matched.push(num);
      if (!httpBasicEnabled && line.includes('httpBasic')) matched.push(num);
      if (evalResult.status >= 401 && exceptionHandling && (line.includes('authenticationEntryPoint') || line.includes('accessDeniedHandler'))) {
        matched.push(num);
      }
    });
    return matched.length > 0 ? matched : [11, 12, 13, 14];
  }, [generatedJava, testTarget, httpBasicEnabled, exceptionHandling, evalResult.status]);

  useEffect(() => {
    setCustomCodeView(generatedJava, 'SecurityConfig.java', activeRuleLines);

    const [method, path] = testTarget.split(' ');
    const effectiveAuth = httpBasicEnabled && testRole !== 'ANONYME';
    const principal = effectiveAuth ? `${testRole.toLowerCase()}.eventpro` : null;
    const authorities = effectiveAuth ? [`ROLE_${testRole}`] : [];

    syncStepSnapshot({
      componentId:
        evalResult.status === 401
          ? 'rest-auth-entry-point'
          : evalResult.status === 403
            ? 'rest-access-denied-handler'
            : 'authorization-filter',
      payload: {
        direction: 'response',
        method,
        path,
        statusCode: evalResult.status,
        statusText: evalResult.status === 200 ? 'OK' : evalResult.status === 401 ? 'Unauthorized' : 'Forbidden',
        headers: {
          'Content-Type': 'application/json',
          'X-Security-Session-Policy': stateless ? 'STATELESS' : 'IF_REQUIRED',
          ...(evalResult.status === 401 ? { 'WWW-Authenticate': 'Basic realm="EventPro API"' } : {}),
        },
        body:
          evalResult.status === 200
            ? JSON.stringify({ endpoint: path, grantedRole: testRole, status: 'OK' }, null, 2)
            : JSON.stringify({ status: evalResult.status, error: evalResult.label, path }, null, 2),
      },
      context: {
        authenticated: effectiveAuth,
        principal,
        authorities,
        credentialsCleared: effectiveAuth,
        authenticationType: effectiveAuth
          ? 'UsernamePasswordAuthenticationToken (authenticated=true)'
          : 'AnonymousAuthenticationToken',
        sessionPolicy: stateless ? 'STATELESS' : 'IF_REQUIRED',
        note: evalResult.detail,
      },
      databaseTrace: null,
      highlightLines: activeRuleLines,
    });
  }, [
    generatedJava,
    activeRuleLines,
    setCustomCodeView,
    syncStepSnapshot,
    testTarget,
    testRole,
    evalResult,
    stateless,
    httpBasicEnabled,
  ]);

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Section 1 : Security Configuration Playground */}
      <section id="playground" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            1. Security Configuration Playground (Lambda DSL)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Activez ou modifiez les options de <code className="font-mono text-xs">HttpSecurity</code> et observez l’impact sur les requetes EventPro et le code Java genere.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Controls */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                Options de la SecurityFilterChain
              </h3>

              {[
                {
                  label: 'csrf(csrf -> csrf.disable())',
                  desc: 'Recommande pour API REST stateless sans cookies',
                  checked: csrfDisabled,
                  toggle: () => setCsrfDisabled(!csrfDisabled),
                },
                {
                  label: 'cors(Customizer.withDefaults())',
                  desc: 'Active CorsFilter avant AuthorizationFilter',
                  checked: corsEnabled,
                  toggle: () => setCorsEnabled(!corsEnabled),
                },
                {
                  label: 'SessionCreationPolicy.STATELESS',
                  desc: 'Ne cree jamais de HttpSession ni de cookie JSESSIONID',
                  checked: stateless,
                  toggle: () => setStateless(!stateless),
                },
                {
                  label: 'httpBasic(Customizer.withDefaults())',
                  desc: 'Active BasicAuthenticationFilter',
                  checked: httpBasicEnabled,
                  toggle: () => setHttpBasicEnabled(!httpBasicEnabled),
                },
                {
                  label: 'exceptionHandling(...) JSON EventPro',
                  desc: 'Branche RestAuthenticationEntryPoint & RestAccessDeniedHandler',
                  checked: exceptionHandling,
                  toggle: () => setExceptionHandling(!exceptionHandling),
                },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex items-start justify-between gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] cursor-pointer"
                >
                  <div>
                    <div className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {opt.desc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={opt.toggle}
                    className="mt-1 accent-[#6DB33F] w-4 h-4 cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-[#232936]">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                Regles authorizeHttpRequests()
              </h3>

              {[
                {
                  label: 'GET /api/v1/events/**',
                  value: getEventsRule,
                  onChange: setGetEventsRule,
                },
                {
                  label: 'POST /api/v1/events/**',
                  value: postEventsRule,
                  onChange: setPostEventsRule,
                },
                {
                  label: '/api/v1/admin/**',
                  value: adminRule,
                  onChange: setAdminRule,
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate">
                    {row.label}
                  </span>
                  <select
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value as MatcherPolicy)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="permitAll">permitAll()</option>
                    <option value="authenticated">authenticated()</option>
                    <option value="hasRole_ORGANISATEUR">hasRole("ORGANISATEUR")</option>
                    <option value="hasAuthority_ROLE_ADMIN">hasAuthority("ROLE_ADMIN")</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Test Simulator */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-[#6DB33F]" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Tester immediatement votre configuration
                </h3>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Endpoint cible
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      'GET /api/v1/events',
                      'POST /api/v1/events',
                      'GET /api/v1/admin/dashboard',
                    ] as const
                  ).map((ep) => (
                    <button
                      key={ep}
                      type="button"
                      onClick={() => setTestTarget(ep)}
                      className={`px-3 py-2 rounded-lg text-left font-mono text-xs border cursor-pointer transition-colors ${
                        testTarget === ep
                          ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {ep}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Profil appelant
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(['ANONYME', 'CLIENT', 'ORGANISATEUR', 'ADMIN'] as EventProRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTestRole(role)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-xs border cursor-pointer transition-colors ${
                        testRole === role
                          ? 'border-[#6DB33F] bg-[#6DB33F] text-slate-950 font-semibold'
                          : 'border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`rounded-lg border p-4 space-y-2 ${
                evalResult.status === 200
                  ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/20'
                  : evalResult.status === 401
                    ? 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20'
                    : 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20'
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {evalResult.status === 200 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : evalResult.status === 401 ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500" />
                )}
                <span>{evalResult.label}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {evalResult.detail}
              </p>
            </div>
          </div>
        </div>

        <FirstMatchFunnelDiagram
          target={testTarget}
          resultStatus={evalResult.status}
          rules={[
            {
              label: 'GET /api/v1/events/**',
              policy: getEventsRule,
              matchesTarget: testTarget === 'GET /api/v1/events',
            },
            {
              label: 'POST /api/v1/events/**',
              policy: postEventsRule,
              matchesTarget: testTarget === 'POST /api/v1/events',
            },
            {
              label: '/api/v1/admin/**',
              policy: adminRule,
              matchesTarget: testTarget === 'GET /api/v1/admin/dashboard',
            },
            {
              label: 'anyRequest()',
              policy: 'authenticated()',
              matchesTarget: true,
            },
          ]}
        />
      </section>

      {/* Section 2 : Code Java genere & Comparaison SS5 vs SS6 */}
      <section id="ss5-vs-ss6" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            2. Code Spring Security 6 genere &amp; Comparaison Spring Security 5
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Cliquez sur <strong>Comparer SS5 / SS6</strong> dans la barre de l’editeur pour confronter l’ancien <code className="font-mono text-xs">WebSecurityConfigurerAdapter</code> au Lambda DSL moderne base sur un <code className="font-mono text-xs">@Bean SecurityFilterChain</code>.
          </p>
        </div>

        <JavaCodePanel
          code={generatedJava}
          fileName="SecurityConfig.java"
          highlightLines={activeRuleLines}
          compareCode={SS5_LEGACY_CODE}
          compareTitle="Spring Security 5 (WebSecurityConfigurerAdapter — Obsolete)"
          mainTitle="Spring Security 6 (Lambda DSL — Recommande)"
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/chapitre/http-basic"
        nextChapterLabel="Chapitre 04 : HTTP Basic Authentication"
      />
    </div>
  );
};
