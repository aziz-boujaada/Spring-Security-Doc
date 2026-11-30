import React, { useEffect, useMemo, useState } from 'react';
import {
  Send,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Shield,
  Database,
  Server,
} from 'lucide-react';
import { EVENTPRO_LAB_META } from '../data/curriculum';
import {
  DEFAULT_FILTER_CHAIN_RULES,
  ENTRYPOINT_AND_HANDLER_JAVA,
  EVENTPRO_ENDPOINTS,
  EVENTPRO_PROFILES,
  EventProDatabaseState,
  PolicyEvaluationResult,
  createInitialEventProDatabase,
  evaluateEventProRequest,
  generateSecurityFilterChainJava,
} from '../data/eventproData';
import {
  EventProRole,
  FilterChainRule,
  HttpMethod,
  RuleAccessType,
  ServerSimulationMode,
} from '../types/academy';
import { ChapterHeader } from '../components/pedagogy/ChapterHeader';
import { JavaCodePanel } from '../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../stores/useSimulationStore';
import { useProgressStore } from '../stores/useProgressStore';
import { EventProLivePipelineDiagram } from '../components/diagrams/ChapterDiagrams';

const ALL_ROLES: EventProRole[] = [
  'ADMIN',
  'ORGANISATEUR',
  'AGENT_CONTROLE',
  'CLIENT',
];

function encodeBasic(user: string, pass: string): string {
  if (!user && !pass) return '';
  try {
    return `Basic ${btoa(`${user}:${pass}`)}`;
  } catch {
    return '';
  }
}

export const EventProLabPage: React.FC = () => {
  const { setCustomCodeView, syncStepSnapshot } = useSimulationStore();
  const markSimulationCompleted = useProgressStore((s) => s.markSimulationCompleted);

  // Request Simulator state
  const [selectedEndpointId, setSelectedEndpointId] = useState(EVENTPRO_ENDPOINTS[2].id); // POST /api/v1/events
  const [method, setMethod] = useState<Exclude<HttpMethod, 'OPTIONS'>>('POST');
  const [path, setPath] = useState('/api/v1/events');
  const [requestBody, setRequestBody] = useState(EVENTPRO_ENDPOINTS[2].sampleRequestBody ?? '');
  const [serverMode, setServerMode] = useState<ServerSimulationMode>('nominal');
  const [dbState, setDbState] = useState<EventProDatabaseState>(() => createInitialEventProDatabase());
  const [activeDbTable, setActiveDbTable] = useState<'events' | 'reservations' | 'payments' | 'tickets'>('events');
  const [selectedProfileId, setSelectedProfileId] = useState('client');
  const [usernameInput, setUsernameInput] = useState('camille.client');
  const [passwordInput, setPasswordInput] = useState('ClientEventPro2026!');

  // Visual FilterChain Builder state
  const [rules, setRules] = useState<FilterChainRule[]>(DEFAULT_FILTER_CHAIN_RULES);
  const [newRuleMethod, setNewRuleMethod] = useState<HttpMethod | 'ALL'>('GET');
  const [newRulePattern, setNewRulePattern] = useState('/api/v1/custom/**');
  const [newRuleAccess, setNewRuleAccess] = useState<RuleAccessType>('hasRole');
  const [newRuleRoles, setNewRuleRoles] = useState<EventProRole[]>(['ORGANISATEUR']);

  // Last executed response
  const [lastResult, setLastResult] = useState<PolicyEvaluationResult | null>(null);
  const [activeResponseTab, setActiveResponseTab] = useState<'body' | 'db' | 'trace' | 'headers'>('body');

  const activeEndpointMeta = useMemo(
    () => EVENTPRO_ENDPOINTS.find((ep) => ep.id === selectedEndpointId),
    [selectedEndpointId]
  );

  const authHeader = useMemo(() => {
    if (!usernameInput && !passwordInput) return '';
    return encodeBasic(usernameInput, passwordInput);
  }, [usernameInput, passwordInput]);

  const generatedJava = useMemo(() => generateSecurityFilterChainJava(rules), [rules]);

  useEffect(() => {
    setCustomCodeView(generatedJava, 'EventProSecurityConfig.java', []);
  }, [generatedJava, setCustomCodeView]);

  // Run initial evaluation so user sees an immediate rich state
  useEffect(() => {
    const res = evaluateEventProRequest({
      method,
      path,
      authHeader,
      rules,
      endpointMeta: activeEndpointMeta,
      dbState,
      serverMode,
      requestBody,
    });
    setLastResult(res);
  }, []);

  const handleSelectEndpoint = (epId: string) => {
    const ep = EVENTPRO_ENDPOINTS.find((e) => e.id === epId);
    if (!ep) return;
    setSelectedEndpointId(ep.id);
    setMethod(ep.method);
    setPath(ep.path);
    setRequestBody(ep.sampleRequestBody ?? '');
  };

  const handleSelectProfile = (profileId: string) => {
    const p = EVENTPRO_PROFILES.find((pr) => pr.id === profileId);
    if (!p) return;
    setSelectedProfileId(p.id);
    setUsernameInput(p.username);
    setPasswordInput(p.password);
  };

  const handleSendRequest = () => {
    const res = evaluateEventProRequest({
      method,
      path,
      authHeader,
      rules,
      endpointMeta: activeEndpointMeta,
      dbState,
      serverMode,
      requestBody,
    });
    setLastResult(res);
    if (res.nextDbState) {
      setDbState(res.nextDbState);
    }
    markSimulationCompleted('eventpro-request-sim');

    syncStepSnapshot({
      componentId:
        res.statusCode === 401
          ? 'rest-auth-entry-point'
          : res.statusCode === 403
            ? 'rest-access-denied-handler'
            : 'controller-endpoint',
      payload: {
        direction: 'response',
        method,
        path,
        statusCode: res.statusCode,
        statusText: res.statusText,
        headers: res.responseHeaders,
        body: res.responseBody,
      },
      context: {
        authenticated: res.authenticated,
        principal: res.principal,
        authorities: res.authenticated ? [`ROLE_${res.role}`] : ['ROLE_ANONYMOUS'],
        credentialsCleared: true,
        authenticationType: res.authenticated
          ? 'UsernamePasswordAuthenticationToken'
          : 'AnonymousAuthenticationToken',
        sessionPolicy: 'STATELESS',
        note: res.decisionReason,
      },
      databaseTrace: res.dbTraces[res.dbTraces.length - 1] ?? null,
      highlightLines:
        res.matchedRuleIndex >= 0 ? [12 + res.matchedRuleIndex] : [],
    });
  };

  const moveRule = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= rules.length) return;
    const copy = [...rules];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setRules(copy);
  };

  const removeRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const addRule = () => {
    if (!newRulePattern.trim()) return;
    const newRule: FilterChainRule = {
      id: `rule-${Date.now()}`,
      method: newRuleMethod,
      pattern: newRulePattern.trim(),
      accessType: newRuleAccess,
      roles:
        newRuleAccess === 'hasRole'
          ? [newRuleRoles[0] ?? 'ADMIN']
          : newRuleAccess === 'hasAnyRole'
            ? newRuleRoles
            : [],
    };
    setRules((prev) => [newRule, ...prev]);
  };

  const applyFirstMatchTrapDemo = () => {
    // Move broad fallback rule to the top or put /payments/** before /payments/*/refund
    const copy = [...DEFAULT_FILTER_CHAIN_RULES];
    const refundIdx = copy.findIndex((r) => r.id === 'rule-refund-admin');
    const payClientIdx = copy.findIndex((r) => r.id === 'rule-pay-client');
    if (refundIdx !== -1 && payClientIdx !== -1 && refundIdx < payClientIdx) {
      const [refundRule] = copy.splice(refundIdx, 1);
      copy.splice(payClientIdx, 0, refundRule);
      setRules(copy);
      handleSelectEndpoint('post-refund');
      handleSelectProfile('client');
    }
  };

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={EVENTPRO_LAB_META} />

      {/* Section 1 : Postman-Style Request Simulator */}
      <section id="request-simulator" className="space-y-5 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              1. Simulateur de requetes REST EventPro
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Selectionnez un endpoint, choisissez un profil (ou modifiez les identifiants) et observez le verdict exact de la chaine Spring Security 6.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] overflow-hidden">
          {/* Top Request Bar */}
          <div className="p-4 border-b border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] flex flex-col sm:flex-row gap-2.5">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as Exclude<HttpMethod, 'OPTIONS'>)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]"
            >
              {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] font-mono text-xs text-slate-900 dark:text-white"
            />

            <button
              type="button"
              onClick={handleSendRequest}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#6DB33F] text-slate-950 font-semibold text-xs hover:bg-[#5FA034] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Envoyer la requete</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-[#232936]">
            {/* Left: Endpoint Catalog & Profile Auth */}
            <div className="lg:col-span-5 p-4 md:p-5 space-y-5">
              {/* Endpoint Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Endpoint EventPro (16 routes)
                </label>
                <select
                  value={selectedEndpointId}
                  onChange={(e) => handleSelectEndpoint(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
                >
                  {EVENTPRO_ENDPOINTS.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      [{ep.method}] {ep.path} — {ep.domain}
                    </option>
                  ))}
                </select>
                {activeEndpointMeta && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {activeEndpointMeta.description}
                  </p>
                )}
              </div>

              {/* Profile Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Profil utilisateur de demonstration
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {EVENTPRO_PROFILES.map((prof) => {
                    const active = selectedProfileId === prof.id;
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => handleSelectProfile(prof.id)}
                        className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="font-mono font-semibold">{prof.role}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug break-words">
                          {prof.displayName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable JSON Body for write endpoints */}
              {['POST', 'PUT', 'PATCH'].includes(method) && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-[#232936]">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Corps JSON de la requete
                    </label>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Persiste en BDD si 200/201
                    </span>
                  </div>
                  <textarea
                    value={requestBody}
                    onChange={(e) => setRequestBody(e.target.value)}
                    rows={4}
                    spellCheck={false}
                    placeholder="{ }"
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-[11px] text-slate-800 dark:text-slate-200 resize-y"
                  />
                </div>
              )}

              {/* Server & Database Fault / Scenario Selector */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#232936]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Server className="w-3.5 h-3.5 text-[#528E2B] dark:text-[#6DB33F]" />
                  <span>Simulation Etat Serveur &amp; Base de donnees</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'nominal', label: 'Nominal (BDD OK)' },
                      { id: 'not_found_404', label: 'Simuler 404 BDD' },
                      { id: 'conflict_409', label: 'Simuler 409 Conflit' },
                      { id: 'db_down_503', label: 'Simuler 503 BDD KO' },
                    ] as const
                  ).map((mode) => {
                    const active = serverMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setServerMode(mode.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium text-left transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Permet d’observer la difference entre un rejet Spring Security (401/403 avant SQL) et une reponse serveur/BDD (404, 409 ou 503).
                </p>
              </div>

              {/* Editable Demo Auth Fields */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-[#232936]">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Identifiants HTTP Basic (modifiables pour tester 401)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={usernameInput}
                    placeholder="username (vide = anonyme)"
                    onChange={(e) => {
                      setSelectedProfileId('custom');
                      setUsernameInput(e.target.value);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={passwordInput}
                    placeholder="password"
                    onChange={(e) => {
                      setSelectedProfileId('custom');
                      setPasswordInput(e.target.value);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs"
                  />
                </div>
                <div className="font-mono text-[11px] p-2 rounded bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] break-all text-slate-500 dark:text-slate-400">
                  {authHeader ? `Authorization: ${authHeader}` : 'Authorization: (aucun header envoye)'}
                </div>
              </div>
            </div>

            {/* Right: Response & Security Trace */}
            <div className="lg:col-span-7 p-4 md:p-5 flex flex-col justify-between gap-4">
              {lastResult && (
                <>
                  {/* Status Banner */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className={`inline-flex items-center gap-2 font-mono text-sm font-bold ${
                          lastResult.statusCode === 200 || lastResult.statusCode === 201
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : lastResult.statusCode === 401 ||
                                lastResult.statusCode === 404 ||
                                lastResult.statusCode === 409
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-500'
                        }`}
                      >
                        {lastResult.statusCode === 200 || lastResult.statusCode === 201 ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : lastResult.statusCode === 401 ||
                          lastResult.statusCode === 404 ||
                          lastResult.statusCode === 409 ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span>
                          HTTP {lastResult.statusCode} {lastResult.statusText}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span>
                          Identite : {lastResult.authenticated ? `${lastResult.principal} (ROLE_${lastResult.role})` : 'ANONYME'}
                        </span>
                        <span className="tabular-nums text-slate-400 dark:text-slate-500">
                          {lastResult.latencyMs} ms
                        </span>
                      </div>
                    </div>

                    <EventProLivePipelineDiagram result={lastResult} />

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#0E1117] p-3 rounded-lg border border-slate-200 dark:border-[#232936]">
                      {lastResult.decisionReason}
                    </p>
                  </div>

                  {/* Response Tabs */}
                  <div className="flex-1 flex flex-col space-y-3">
                    <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936] w-fit">
                      {[
                        { id: 'body', label: 'Reponse JSON' },
                        { id: 'db', label: `SQL & Base de donnees (${lastResult.dbTraces.length})` },
                        { id: 'trace', label: 'Trace Spring Security' },
                        { id: 'headers', label: 'Headers HTTP' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveResponseTab(t.id as typeof activeResponseTab)}
                          className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                            activeResponseTab === t.id
                              ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {activeResponseTab === 'body' && (
                      <pre className="flex-1 font-mono text-xs p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words max-h-[440px]">
                        {lastResult.responseBody}
                      </pre>
                    )}

                    {activeResponseTab === 'db' && (
                      <div className="space-y-2.5">
                        {lastResult.dbTraces.map((trace, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0B0D11] space-y-2 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                                <Database className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                <span>{trace.engine}</span>
                              </span>
                              <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                                <span
                                  className={`font-semibold ${
                                    trace.operation === 'DENIED' || trace.operation === 'ERROR'
                                      ? 'text-rose-500'
                                      : trace.operation === 'SKIPPED'
                                        ? 'text-slate-500 dark:text-slate-400'
                                        : trace.operation === 'INSERT' || trace.operation === 'UPDATE'
                                          ? 'text-emerald-600 dark:text-emerald-400'
                                          : 'text-sky-600 dark:text-sky-400'
                                  }`}
                                >
                                  {trace.operation}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 dark:text-slate-400">
                                  {trace.rowCount ?? 0} ligne(s)
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 dark:text-slate-400">
                                  {trace.executionMs.toFixed(1)} ms
                                </span>
                              </div>
                            </div>

                            <pre className="font-mono text-[11px] p-2 rounded bg-white dark:bg-[#12151C] border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                              {trace.sql}
                            </pre>

                            {trace.params && trace.params.length > 0 && (
                              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                Parametres : [{trace.params.map((p) => `"${p}"`).join(', ')}]
                              </div>
                            )}

                            {trace.returnedRecord && (
                              <pre className="font-mono text-[11px] p-2 rounded bg-emerald-500/5 border border-emerald-500/20 overflow-x-auto text-emerald-700 dark:text-emerald-300 whitespace-pre-wrap break-words">
                                {trace.returnedRecord}
                              </pre>
                            )}

                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                              {trace.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeResponseTab === 'headers' && (
                      <div className="font-mono text-xs p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936] space-y-1.5">
                        {Object.entries(lastResult.responseHeaders).map(([k, v]) => (
                          <div key={k}>
                            <span className="text-sky-600 dark:text-sky-400">{k}:</span>{' '}
                            <span className="text-slate-800 dark:text-slate-200">{v}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeResponseTab === 'trace' && (
                      <div className="space-y-2">
                        {lastResult.filterTrace.map((tr, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0B0D11] flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="font-mono font-semibold text-slate-900 dark:text-white">
                                {tr.filter}
                              </div>
                              <div className="text-slate-600 dark:text-slate-400">{tr.detail}</div>
                            </div>
                            <span
                              className={`font-mono text-[11px] font-semibold shrink-0 ${
                                tr.outcome === 'FAIL_401'
                                  ? 'text-amber-500'
                                  : tr.outcome === 'FAIL_403' || tr.outcome === 'FAIL_DB'
                                    ? 'text-rose-500'
                                    : tr.outcome === 'ALLOW' || tr.outcome === 'AUTHENTICATED'
                                      ? 'text-emerald-500'
                                      : 'text-slate-400'
                              }`}
                            >
                              {tr.outcome}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Distinction Security vs Business Status */}
                  {activeEndpointMeta && (
                    <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] p-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Securite vs Logique metier :{' '}
                        </strong>
                        {activeEndpointMeta.businessNote}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Live Interactive EventPro PostgreSQL Database Explorer */}
        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-sky-500 shrink-0" />
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Base de donnees PostgreSQL EventPro (etat en direct)
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Les requetes autorisees (POST, PUT, PATCH, DELETE) modifient ces tables en temps reel.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936]">
                {(
                  [
                    { id: 'events', label: `events (${dbState.events.length})` },
                    { id: 'reservations', label: `reservations (${dbState.reservations.length})` },
                    { id: 'payments', label: `payments (${dbState.payments.length})` },
                    { id: 'tickets', label: `tickets (${dbState.tickets.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveDbTable(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                      activeDbTable === tab.id
                        ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white font-semibold'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDbState(createInitialEventProDatabase())}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262C3A] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reinitialiser BDD</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {activeDbTable === 'events' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#232936] text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0E1117]/60">
                    <th className="py-2 px-3 font-mono">id</th>
                    <th className="py-2 px-3 font-semibold">title</th>
                    <th className="py-2 px-3 font-semibold">venue</th>
                    <th className="py-2 px-3 font-mono text-right">available / cap</th>
                    <th className="py-2 px-3 font-mono text-right">price_eur</th>
                    <th className="py-2 px-3 font-mono">status</th>
                    <th className="py-2 px-3 font-mono">organizer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
                  {dbState.events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-500">#{ev.id}</td>
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">{ev.title}</td>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{ev.venue}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-slate-200">
                        {ev.availableTickets} / {ev.capacity}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-slate-200">
                        {ev.priceEur.toFixed(2)} €
                      </td>
                      <td
                        className={`py-2 px-3 font-mono font-semibold ${
                          ev.status === 'PUBLISHED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {ev.status}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400">{ev.organizer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeDbTable === 'reservations' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#232936] text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0E1117]/60">
                    <th className="py-2 px-3 font-mono">reservation_id</th>
                    <th className="py-2 px-3 font-semibold">event</th>
                    <th className="py-2 px-3 font-mono">owner</th>
                    <th className="py-2 px-3 font-mono text-right">qty</th>
                    <th className="py-2 px-3 font-mono text-right">total_eur</th>
                    <th className="py-2 px-3 font-mono">ticket_code</th>
                    <th className="py-2 px-3 font-mono">status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
                  {dbState.reservations.map((r) => (
                    <tr key={r.reservationId} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {r.reservationId}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-200">
                        #{r.eventId} · {r.eventTitle}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">{r.owner}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right">{r.quantity}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right">{r.totalEur.toFixed(2)} €</td>
                      <td className="py-2 px-3 font-mono text-sky-600 dark:text-sky-400">{r.ticketCode}</td>
                      <td
                        className={`py-2 px-3 font-mono font-semibold ${
                          r.status === 'CONFIRMED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : r.status === 'CANCELLED'
                              ? 'text-rose-500'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {r.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeDbTable === 'payments' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#232936] text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0E1117]/60">
                    <th className="py-2 px-3 font-mono">payment_id</th>
                    <th className="py-2 px-3 font-mono">reservation_id</th>
                    <th className="py-2 px-3 font-mono">owner</th>
                    <th className="py-2 px-3 font-mono text-right">amount_eur</th>
                    <th className="py-2 px-3 font-mono">status</th>
                    <th className="py-2 px-3 font-mono">paid_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
                  {dbState.payments.map((p) => (
                    <tr key={p.paymentId} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white">
                        {p.paymentId}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">{p.reservationId}</td>
                      <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">{p.owner}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right">{p.amountEur.toFixed(2)} €</td>
                      <td
                        className={`py-2 px-3 font-mono font-semibold ${
                          p.status === 'CAPTURED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {p.status}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400">{p.paidAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeDbTable === 'tickets' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#232936] text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0E1117]/60">
                    <th className="py-2 px-3 font-mono">ticket_code</th>
                    <th className="py-2 px-3 font-mono">event_id</th>
                    <th className="py-2 px-3 font-mono">holder</th>
                    <th className="py-2 px-3 font-mono">status</th>
                    <th className="py-2 px-3 font-mono">checked_in_at</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
                  {dbState.tickets.map((t) => (
                    <tr key={t.ticketCode} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono font-semibold text-sky-600 dark:text-sky-400">
                        {t.ticketCode}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums">#{t.eventId}</td>
                      <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">{t.holder}</td>
                      <td
                        className={`py-2 px-3 font-mono font-semibold ${
                          t.status === 'CHECKED_IN'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {t.status}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400">
                        {t.checkedInAt ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Interactive Complete Matrix Reference */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Matrice complete des autorisations EventPro (Cliquez une ligne pour la charger)
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              200 = Autorise · 401 = Authentification requise · 403 = Role insuffisant
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 font-semibold">Endpoint</th>
                  <th className="py-2.5 px-3 font-semibold text-center">ANONYME</th>
                  <th className="py-2.5 px-3 font-semibold text-center">CLIENT</th>
                  <th className="py-2.5 px-3 font-semibold text-center">ORGANISATEUR</th>
                  <th className="py-2.5 px-3 font-semibold text-center">AGENT_CONTROLE</th>
                  <th className="py-2.5 px-3 font-semibold text-center">ADMIN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
                {EVENTPRO_ENDPOINTS.map((ep) => {
                  const statusForRole = (r: EventProRole) => {
                    if (ep.allowedRoles.includes(r)) return '200';
                    if (r === 'ANONYME') return '401';
                    return '403';
                  };
                  return (
                    <tr
                      key={ep.id}
                      onClick={() => handleSelectEndpoint(ep.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedEndpointId === ep.id
                          ? 'bg-[#6DB33F]/10'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono whitespace-nowrap">
                        <span className="font-semibold text-[#528E2B] dark:text-[#6DB33F] mr-2">
                          {ep.method}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">{ep.path}</span>
                      </td>
                      {(['ANONYME', 'CLIENT', 'ORGANISATEUR', 'AGENT_CONTROLE', 'ADMIN'] as EventProRole[]).map(
                        (role) => {
                          const code = statusForRole(role);
                          return (
                            <td
                              key={role}
                              className={`py-2 px-3 text-center font-mono tabular-nums font-medium ${
                                code === '200'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : code === '401'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-rose-500'
                              }`}
                            >
                              {code}
                            </td>
                          );
                        }
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2 : Error Inspector (EntryPoint & AccessDeniedHandler) */}
      <section id="error-inspector" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            2. Gestion JSON des erreurs : RestAuthenticationEntryPoint &amp; RestAccessDeniedHandler
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            Par defaut, Spring Security renvoie des reponses HTML ou vides peu adaptees aux API REST. EventPro personnalise <code className="font-mono text-xs">ExceptionTranslationFilter</code> avec deux handlers retournant systématiquement <code className="font-mono text-xs">timestamp</code>, <code className="font-mono text-xs">status</code>, <code className="font-mono text-xs">error</code>, <code className="font-mono text-xs">message</code> et <code className="font-mono text-xs">path</code>.
          </p>
        </div>

        <JavaCodePanel
          code={ENTRYPOINT_AND_HANDLER_JAVA}
          fileName="RestSecurityHandlers.java"
        />
      </section>

      {/* Section 3 : SecurityFilterChain Visual Builder */}
      <section id="visual-builder" className="space-y-5 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              3. SecurityFilterChain Visual Builder (First-Match-Wins)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Reordonnez les regles ci-dessous : la <strong>premiere regle correspondante</strong> l’emporte toujours. Testez ensuite dans le simulateur ci-dessus !
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={applyFirstMatchTrapDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-medium cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Simuler piege d’ordre (/refund)</span>
            </button>

            <button
              type="button"
              onClick={() => setRules(DEFAULT_FILTER_CHAIN_RULES)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#262C3A] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reinitialiser EventPro</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
          {/* Add Rule Bar */}
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] flex flex-wrap items-center gap-2">
            <select
              value={newRuleMethod}
              onChange={(e) => setNewRuleMethod(e.target.value as HttpMethod | 'ALL')}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] font-mono text-xs"
            >
              <option value="ALL">ALL</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>

            <input
              type="text"
              value={newRulePattern}
              onChange={(e) => setNewRulePattern(e.target.value)}
              placeholder="/api/v1/..."
              className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] font-mono text-xs"
            />

            <select
              value={newRuleAccess}
              onChange={(e) => setNewRuleAccess(e.target.value as RuleAccessType)}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#262C3A] bg-white dark:bg-[#12151C] font-mono text-xs"
            >
              <option value="permitAll">permitAll()</option>
              <option value="authenticated">authenticated()</option>
              <option value="hasRole">hasRole(...)</option>
              <option value="hasAnyRole">hasAnyRole(...)</option>
              <option value="denyAll">denyAll()</option>
            </select>

            {(newRuleAccess === 'hasRole' || newRuleAccess === 'hasAnyRole') && (
              <div className="flex flex-wrap items-center gap-1">
                {ALL_ROLES.map((r) => {
                  const active = newRuleRoles.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        if (newRuleAccess === 'hasRole') {
                          setNewRuleRoles([r]);
                        } else {
                          setNewRuleRoles((prev) =>
                            prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
                          );
                        }
                      }}
                      className={`px-2 py-1 rounded font-mono text-[11px] border cursor-pointer ${
                        active
                          ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F]'
                          : 'border-slate-200 dark:border-[#262C3A] text-slate-500'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={addRule}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6DB33F] text-slate-950 font-semibold text-xs hover:bg-[#5FA034] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter en tete</span>
            </button>
          </div>

          {/* Rules List */}
          <div className="space-y-2">
            {rules.map((rule, idx) => {
              const isMatched = lastResult?.matchedRule?.id === rule.id;
              return (
                <div
                  key={rule.id}
                  className={`flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border transition-colors ${
                    isMatched
                      ? 'border-[#6DB33F] bg-[#6DB33F]/10'
                      : 'border-slate-200 dark:border-[#232936] bg-slate-50/60 dark:bg-[#0E1117]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-slate-400 w-5">
                      #{idx + 1}
                    </span>
                    <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 w-14">
                      {rule.method}
                    </span>
                    <span className="font-mono text-xs text-slate-900 dark:text-white break-all">
                      {rule.pattern}
                    </span>
                    <span className="font-mono text-xs text-[#528E2B] dark:text-[#6DB33F]">
                      → {rule.accessType}
                      {rule.roles.length > 0 ? `(${rule.roles.join(', ')})` : '()'}
                    </span>
                    {isMatched && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                        <Shield className="w-3.5 h-3.5" />
                        <span>Regle appliquee (First Match)</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveRule(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                      aria-label="Monter la regle"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveRule(idx, 1)}
                      disabled={idx === rules.length - 1}
                      className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                      aria-label="Descendre la regle"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRule(rule.id)}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                      aria-label="Supprimer la regle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <JavaCodePanel
          code={generatedJava}
          fileName="EventProSecurityConfig.java"
          highlightLines={
            lastResult && lastResult.matchedRuleIndex >= 0
              ? [13 + lastResult.matchedRuleIndex]
              : []
          }
        />
      </section>

      <InteractiveQuiz chapter={EVENTPRO_LAB_META} />
    </div>
  );
};
