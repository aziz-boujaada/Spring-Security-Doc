import React from 'react';
import { Code2, Cpu, Shield, CheckCircle2, XCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { COMPONENTS_CATALOG } from '../../data/componentsCatalog';
import { JavaCodePanel } from '../code/JavaCodePanel';

export const RightInspector: React.FC = () => {
  const {
    selectedComponentId,
    inspectorTab,
    setInspectorTab,
    livePayload,
    liveContext,
    liveDatabaseTrace,
    liveJavaCode,
    liveJavaFileName,
    liveHighlightLines,
  } = useSimulationStore();

  const component =
    (selectedComponentId ? COMPONENTS_CATALOG[selectedComponentId] : null) ??
    COMPONENTS_CATALOG['security-filter-chain'];

  return (
    <aside className="h-full flex flex-col bg-white dark:bg-[#0E1117]">
      {/* Tab Switcher */}
      <div className="p-3 border-b border-slate-200 dark:border-[#232936]">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#12151C] border border-slate-200 dark:border-[#232936]">
          <button
            type="button"
            onClick={() => setInspectorTab('component')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              inspectorTab === 'component'
                ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Composant</span>
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab('context')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              inspectorTab === 'context'
                ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Contexte</span>
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab('code')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              inspectorTab === 'code'
                ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code Java</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {inspectorTab === 'component' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>{component.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono truncate">{component.packagePath}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
                {component.name}
              </h3>
              <div className="font-mono text-xs text-[#528E2B] dark:text-[#6DB33F] mt-0.5">
                {component.javaClass}
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {component.summary}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Responsabilites cles
              </h4>
              <ul className="space-y-2">
                {component.responsibilities.map((resp, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2"
                  >
                    <span className="font-mono text-[#6DB33F] mt-0.5">0{idx + 1}</span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {component.eventProNote && (
              <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C] p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="font-semibold text-slate-900 dark:text-white mb-1">
                  Application dans EventPro
                </div>
                {component.eventProNote}
              </div>
            )}
          </div>
        )}

        {inspectorTab === 'context' && (
          <div className="space-y-5">
            {/* SecurityContextHolder / Authentication / GrantedAuthority Snapshot */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                SecurityContext · Authentication · GrantedAuthority
              </h4>
              {liveContext ? (
                <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">isAuthenticated()</span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-medium ${
                        liveContext.authenticated
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {liveContext.authenticated ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {String(liveContext.authenticated)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">Authentication</span>
                    <span className="font-mono text-right text-slate-900 dark:text-slate-100 break-all">
                      {liveContext.authenticationType}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">getPrincipal()</span>
                    <span className="font-mono text-slate-900 dark:text-slate-100 truncate">
                      {liveContext.principal ?? 'null'}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">GrantedAuthority[]</span>
                    <span className="font-mono text-right text-[#528E2B] dark:text-[#6DB33F] break-all">
                      {liveContext.authorities.length > 0
                        ? liveContext.authorities.join(', ')
                        : '[]'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">eraseCredentials()</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      {String(liveContext.credentialsCleared)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Session Policy</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      {liveContext.sessionPolicy}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-[#232936] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {liveContext.note}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lancez une simulation dans la zone centrale pour inspecter l’objet Authentication en temps reel.
                </p>
              )}
            </div>

            {/* HTTP Payload / Headers Snapshot */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Donnees HTTP &amp; reponse serveur
              </h4>
              {livePayload ? (
                <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                      {livePayload.direction === 'request' && (
                        <>
                          <ArrowUpRight className="w-3.5 h-3.5 text-sky-500" />
                          <span>Requete entrante</span>
                        </>
                      )}
                      {livePayload.direction === 'response' && (
                        <>
                          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Reponse serveur HTTP</span>
                        </>
                      )}
                      {livePayload.direction === 'internal' && <span>Execution interne</span>}
                    </span>
                    {livePayload.statusCode && (
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          livePayload.statusCode >= 400
                            ? 'text-rose-500'
                            : livePayload.statusCode >= 300
                              ? 'text-amber-500'
                              : 'text-emerald-500'
                        }`}
                      >
                        {livePayload.statusCode} {livePayload.statusText}
                      </span>
                    )}
                  </div>

                  {livePayload.method && livePayload.path && (
                    <div className="font-mono text-[11px] bg-white dark:bg-[#0B0D11] px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#232936] text-slate-800 dark:text-slate-200">
                      {livePayload.method} {livePayload.path}
                    </div>
                  )}

                  {Object.keys(livePayload.headers).length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        En-tetes / Attributs :
                      </div>
                      <div className="font-mono text-[11px] space-y-1 bg-white dark:bg-[#0B0D11] p-2.5 rounded border border-slate-200 dark:border-[#232936] overflow-x-auto">
                        {Object.entries(livePayload.headers).map(([k, v]) => (
                          <div key={k} className="break-all">
                            <span className="text-sky-600 dark:text-sky-400">{k}:</span>{' '}
                            <span className="text-slate-700 dark:text-slate-300">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {livePayload.body && (
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Corps :</div>
                      <pre className="font-mono text-[11px] bg-white dark:bg-[#0B0D11] p-2.5 rounded border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-700 dark:text-slate-300">
                        {livePayload.body}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucun paquet capture pour le moment.
                </p>
              )}
            </div>

            {/* Database Response Snapshot */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Reponse Base de donnees (BDD)
              </h4>
              {liveDatabaseTrace ? (
                <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                      {liveDatabaseTrace.engine}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${
                        liveDatabaseTrace.operation === 'DENIED' || liveDatabaseTrace.operation === 'ERROR'
                          ? 'text-rose-500'
                          : 'text-[#528E2B] dark:text-[#6DB33F]'
                      }`}
                    >
                      {liveDatabaseTrace.operation} · {liveDatabaseTrace.executionMs}ms
                    </span>
                  </div>
                  <pre className="font-mono text-[11px] bg-white dark:bg-[#0B0D11] p-2.5 rounded border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-700 dark:text-slate-300">
                    {liveDatabaseTrace.sql}
                  </pre>
                  {liveDatabaseTrace.returnedRecord && (
                    <pre className="font-mono text-[11px] bg-white dark:bg-[#0B0D11] p-2.5 rounded border border-slate-200 dark:border-[#232936] overflow-x-auto text-emerald-700 dark:text-emerald-300">
                      {liveDatabaseTrace.returnedRecord}
                    </pre>
                  )}
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {liveDatabaseTrace.note}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucune requete BDD a cette etape de la chaine.
                </p>
              )}
            </div>
          </div>
        )}

        {inspectorTab === 'code' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Les lignes surlignees en vert correspondent directement a l’etape active de la simulation.
            </p>
            {liveJavaCode ? (
              <JavaCodePanel
                code={liveJavaCode}
                fileName={liveJavaFileName}
                highlightLines={liveHighlightLines}
              />
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ouvrez un chapitre avec simulation pour inspecter le code Java associe.
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
