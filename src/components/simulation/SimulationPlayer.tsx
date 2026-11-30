import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Database,
  Server,
  Code2,
} from 'lucide-react';
import { SimulationDefinition } from '../../types/academy';
import { PlaybackSpeed, useSimulationStore } from '../../stores/useSimulationStore';
import { useProgressStore } from '../../stores/useProgressStore';
import { useUiStore } from '../../stores/useUiStore';
import { FlowDiagram } from './FlowDiagram';
import { JavaCodePanel } from '../code/JavaCodePanel';
import { motion, AnimatePresence } from 'motion/react';

interface SimulationPlayerProps {
  simulation: SimulationDefinition;
  diagramHeightClass?: string;
}

export const SimulationPlayer: React.FC<SimulationPlayerProps> = ({
  simulation,
  diagramHeightClass = 'h-[400px] md:h-[470px]',
}) => {
  const {
    activeSimId,
    scenarioId,
    stepIndex,
    isPlaying,
    speed,
    selectedComponentId,
    initSimulation,
    setScenario,
    setStepIndex,
    nextStep,
    prevStep,
    resetSimulation,
    togglePlay,
    setSpeed,
    selectComponent,
    syncStepSnapshot,
    setIsPlaying,
  } = useSimulationStore();

  const markSimulationCompleted = useProgressStore((s) => s.markSimulationCompleted);
  const { setMobileInspectorOpen, setRightInspectorOpen } = useUiStore();
  const [useAlternateView, setUseAlternateView] = useState(false);
  const [showInlineJava, setShowInlineJava] = useState(true);

  const activeScenario =
    simulation.scenarios.find((sc) => sc.id === scenarioId) ?? simulation.scenarios[0];

  const currentStep =
    activeScenario.steps[Math.min(stepIndex, activeScenario.steps.length - 1)] ??
    activeScenario.steps[0];

  // Initialize store when mounting a simulation
  useEffect(() => {
    const firstSc = simulation.scenarios[0];
    initSimulation({
      simId: simulation.id,
      scenarioId: firstSc.id,
      totalSteps: firstSc.steps.length,
      defaultComponentId: firstSc.steps[0]?.componentId ?? 'client-http',
      javaCode: simulation.javaCode,
      javaFileName: simulation.javaFileName,
    });
    setUseAlternateView(false);
    return () => {
      setIsPlaying(false);
    };
  }, [simulation.id]);

  // Sync active step snapshot to RightInspector
  useEffect(() => {
    if (activeSimId === simulation.id && currentStep) {
      syncStepSnapshot({
        componentId: currentStep.componentId,
        payload: currentStep.payload,
        context: currentStep.securityContext,
        databaseTrace: currentStep.databaseTrace ?? null,
        highlightLines: currentStep.highlightLines,
      });

      if (stepIndex === activeScenario.steps.length - 1) {
        markSimulationCompleted(simulation.id);
      }
    }
  }, [activeSimId, simulation.id, activeScenario.id, stepIndex]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || activeSimId !== simulation.id) return;
    const baseMs = 1900;
    const interval = setInterval(() => {
      nextStep();
    }, baseMs / speed);
    return () => clearInterval(interval);
  }, [isPlaying, speed, activeSimId, simulation.id, nextStep]);

  // Keyboard shortcuts when player is visible
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        prevStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextStep, prevStep]);

  const activeNodes =
    useAlternateView && simulation.alternateView ? simulation.alternateView.nodes : simulation.nodes;
  const activeEdges =
    useAlternateView && simulation.alternateView ? simulation.alternateView.edges : simulation.edges;

  const progressPercent = Math.round(((stepIndex + 1) / activeScenario.steps.length) * 100);

  return (
    <section className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] overflow-hidden">
      {/* Simulation Header & Scenario Picker */}
      <div className="p-4 md:p-5 border-b border-slate-200 dark:border-[#232936] flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {simulation.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {simulation.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {simulation.alternateView && (
              <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936]">
                <button
                  type="button"
                  onClick={() => setUseAlternateView(false)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !useAlternateView
                      ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {simulation.alternateView.defaultLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setUseAlternateView(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    useAlternateView
                      ? 'bg-white dark:bg-[#1B202B] text-[#528E2B] dark:text-[#6DB33F] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{simulation.alternateView.label}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInlineJava(!showInlineJava)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showInlineJava
                  ? 'border-[#6DB33F] bg-[#6DB33F]/10 text-[#4B8325] dark:text-[#6DB33F]'
                  : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Code Java synchronise</span>
            </button>
          </div>
        </div>

        {/* Scenarios Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Scenario :
          </span>
          {simulation.scenarios.map((sc) => {
            const isSelected = sc.id === activeScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenario(sc.id, sc.steps.length)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-[#6DB33F] bg-[#6DB33F]/12 text-[#4B8325] dark:text-[#6DB33F]'
                    : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {sc.outcomeType === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                {sc.outcomeType === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                {sc.outcomeType === 'error' && <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive React Flow Canvas (+ Optional Synchronized Java Code) */}
      <div className="p-4 bg-slate-50/40 dark:bg-[#0E1117]">
        <div
          className={`grid grid-cols-1 gap-4 ${
            showInlineJava ? 'xl:grid-cols-12 items-stretch' : ''
          }`}
        >
          <div className={showInlineJava ? 'xl:col-span-7 min-w-0' : 'w-full'}>
            <FlowDiagram
              nodes={activeNodes}
              edges={activeEdges}
              activeNodeIds={currentStep.activeNodeIds}
              completedNodeIds={currentStep.completedNodeIds}
              errorNodeIds={currentStep.errorNodeIds}
              warningNodeIds={currentStep.warningNodeIds}
              activeEdgeIds={currentStep.activeEdgeIds}
              selectedComponentId={selectedComponentId}
              onSelectComponent={(compId) => {
                selectComponent(compId, true);
                if (window.innerWidth < 1024) {
                  setMobileInspectorOpen(true);
                } else {
                  setRightInspectorOpen(true);
                }
              }}
              heightClass={diagramHeightClass}
            />
          </div>

          {showInlineJava && (
            <div className="xl:col-span-5 min-w-0 flex flex-col justify-between gap-2">
              <JavaCodePanel
                code={simulation.javaCode}
                fileName={simulation.javaFileName}
                highlightLines={currentStep.highlightLines}
                compact
              />
              {currentStep.highlightLines.length > 0 && (
                <div className="px-3 py-1.5 rounded-lg border border-[#6DB33F]/30 bg-[#6DB33F]/10 text-[11px] font-mono text-[#4B8325] dark:text-[#6DB33F]">
                  Lignes synchronisees avec l’etape {stepIndex + 1} : L.{currentStep.highlightLines.join(', L.')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Controls & Dynamic Step Explanation */}
      <div className="p-4 md:p-5 border-t border-slate-200 dark:border-[#232936] space-y-4">
        {/* Step Progress Bar */}
        <div className="flex items-center gap-2">
          {activeScenario.steps.map((st, idx) => {
            const passed = idx <= stepIndex;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
                title={st.title}
                aria-label={`Aller a l'etape ${idx + 1} : ${st.title}`}
                className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
                  idx === stepIndex
                    ? 'bg-[#6DB33F]'
                    : passed
                      ? 'bg-[#6DB33F]/45'
                      : 'bg-slate-200 dark:bg-[#232936] hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              />
            );
          })}
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 pl-2 whitespace-nowrap">
            {stepIndex + 1} / {activeScenario.steps.length} · {progressPercent}%
          </span>
        </div>

        {/* Playback Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#6DB33F] text-slate-950 hover:bg-[#5FA034] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Demarrer'}</span>
            </button>

            <button
              type="button"
              onClick={prevStep}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#262C3A] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span>Etape precedente</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                nextStep();
              }}
              disabled={stepIndex >= activeScenario.steps.length - 1}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#262C3A] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Etape suivante</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reinitialiser</span>
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 px-2">Vitesse</span>
            {([0.5, 1, 2] as PlaybackSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`px-2 py-1 rounded text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                  speed === spd
                    ? 'bg-white dark:bg-[#1B202B] text-[#528E2B] dark:text-[#6DB33F] font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                x{spd}
              </button>
            ))}
          </div>
        </div>

        {/* Active Step Narrative Box + Live SecurityContext Strip */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScenario.id}-${currentStep.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {currentStep.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Principal :{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {currentStep.securityContext.principal ?? 'anonyme'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#528E2B] dark:text-[#6DB33F]">
                  GrantedAuthority: [{currentStep.securityContext.authorities.join(', ') || 'AUCUNE'}]
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentStep.description}
            </p>
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#232936] flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <span>Authentication: {currentStep.securityContext.authenticationType}</span>
              <span>SessionPolicy: {currentStep.securityContext.sessionPolicy}</span>
              <span>Credentials effaces: {String(currentStep.securityContext.credentialsCleared)}</span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Live Server & Database Response Simulation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Database Simulation Card */}
          <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Database className="w-3.5 h-3.5 text-[#528E2B] dark:text-[#6DB33F]" />
                <span>Simulation Base de donnees</span>
              </span>
              {currentStep.databaseTrace ? (
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    currentStep.databaseTrace.operation === 'DENIED' || currentStep.databaseTrace.operation === 'ERROR'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {currentStep.databaseTrace.operation} · {currentStep.databaseTrace.executionMs}ms
                </span>
              ) : (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  En memoire / Filtres
                </span>
              )}
            </div>

            {currentStep.databaseTrace ? (
              <div className="space-y-1.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {currentStep.databaseTrace.engine}
                  {typeof currentStep.databaseTrace.rowCount === 'number'
                    ? ` · ${currentStep.databaseTrace.rowCount} ligne(s)`
                    : ''}
                </div>
                <pre className="font-mono text-[11px] p-2 rounded bg-white dark:bg-[#12151C] border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                  {currentStep.databaseTrace.sql}
                </pre>
                {currentStep.databaseTrace.returnedRecord && (
                  <pre className="font-mono text-[11px] p-2 rounded bg-white dark:bg-[#12151C] border border-emerald-500/30 overflow-x-auto text-emerald-700 dark:text-emerald-300 whitespace-pre-wrap break-words">
                    {currentStep.databaseTrace.returnedRecord}
                  </pre>
                )}
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {currentStep.databaseTrace.note}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Aucune requete SQL executee a cette etape : le traitement s’effectue dans les filtres Tomcat / Spring Security.
              </p>
            )}
          </div>

          {/* Server Response Simulation Card */}
          <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Server className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Simulation Reponse Serveur</span>
              </span>
              {currentStep.payload.statusCode ? (
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums ${
                    currentStep.payload.statusCode >= 400
                      ? 'text-rose-600 dark:text-rose-400'
                      : currentStep.payload.statusCode >= 300
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  HTTP {currentStep.payload.statusCode} {currentStep.payload.statusText}
                </span>
              ) : (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {currentStep.payload.direction === 'request' ? 'Requete entrante' : 'Traitement interne'}
                </span>
              )}
            </div>

            {Object.keys(currentStep.payload.headers).length > 0 && (
              <div className="font-mono text-[11px] p-2 rounded bg-white dark:bg-[#12151C] border border-slate-200 dark:border-[#232936] overflow-x-auto space-y-0.5">
                {Object.entries(currentStep.payload.headers).map(([k, v]) => (
                  <div key={k} className="break-all">
                    <span className="text-sky-600 dark:text-sky-400">{k}:</span>{' '}
                    <span className="text-slate-700 dark:text-slate-300">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {currentStep.payload.body ? (
              <pre className="font-mono text-[11px] p-2 rounded bg-white dark:bg-[#12151C] border border-slate-200 dark:border-[#232936] overflow-x-auto text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                {currentStep.payload.body}
              </pre>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Reponse HTTP finale generee en fin de chaine (ou des qu’un filtre rejette la requete).
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
