import React from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { SPRING_ARCHITECTURE_SIMULATION } from '../../data/simulations';
import { COMPONENTS_CATALOG } from '../../data/componentsCatalog';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { SimulationPlayer } from '../../components/simulation/SimulationPlayer';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { useUiStore } from '../../stores/useUiStore';

const chapter = CHAPTERS[1];

const CORE_COMPONENT_IDS = [
  'delegating-filter-proxy',
  'filter-chain-proxy',
  'security-filter-chain',
  'basic-auth-filter',
  'username-password-filter',
  'exception-translation-filter',
  'authorization-filter',
  'authentication-manager',
  'provider-manager',
  'dao-auth-provider',
  'user-details-service',
  'password-encoder',
  'security-context-holder',
];

export const Chapter2Architecture: React.FC = () => {
  const { selectedComponentId, selectComponent, liveHighlightLines } = useSimulationStore();
  const { setRightInspectorOpen, setMobileInspectorOpen } = useUiStore();

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Main Interactive Simulation */}
      <section id="lifecycle-sim" className="space-y-4 scroll-mt-20">
        <SimulationPlayer
          simulation={SPRING_ARCHITECTURE_SIMULATION}
          diagramHeightClass="h-[460px] md:h-[520px]"
        />
      </section>

      {/* Conceptual vs Real Order Explanation */}
      <section id="delegation-chain" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Flux conceptuel vs Ordre reel des filtres
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-[#528E2B] dark:text-[#6DB33F]">
              Pourquoi distinguer les deux vues ?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Conceptuellement, l’authentification (<code className="font-mono">BasicAuthenticationFilter</code>) fait appel a un arbre d’objets metier (<code className="font-mono">ProviderManager</code> → <code className="font-mono">DaoAuthenticationProvider</code>). Mais dans Tomcat, la requete traverse simplement une <strong>liste plate et ordonnee de filtres Servlet</strong> geree par <code className="font-mono">FilterChainProxy</code>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-sky-600 dark:text-sky-400">
              Pourquoi ExceptionTranslationFilter precede AuthorizationFilter ?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              En Java, un filtre enveloppe l’appel <code className="font-mono">chain.doFilter(req, res)</code> dans un bloc <code className="font-mono">try / catch</code>. <code className="font-mono">ExceptionTranslationFilter</code> doit donc entourer <code className="font-mono">AuthorizationFilter</code> pour attraper ses exceptions et renvoyer 401 ou 403.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Component Reference Grid */}
      <section id="auth-mechanics" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Explorateur des composants internes
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Cliquez sur n’importe quel composant pour afficher sa fiche technique complete dans le panneau inspecteur droit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CORE_COMPONENT_IDS.map((id) => {
            const comp = COMPONENTS_CATALOG[id];
            if (!comp) return null;
            const active = selectedComponentId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  selectComponent(id, true);
                  if (window.innerWidth < 1024) {
                    setMobileInspectorOpen(true);
                  } else {
                    setRightInspectorOpen(true);
                  }
                }}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#6DB33F] bg-[#6DB33F]/10'
                    : 'border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {comp.category}
                </div>
                <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white mt-0.5 break-words">
                  {comp.name}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {comp.summary}
                </p>
              </button>
            );
          })}
        </div>

        <JavaCodePanel
          code={SPRING_ARCHITECTURE_SIMULATION.javaCode}
          fileName={SPRING_ARCHITECTURE_SIMULATION.javaFileName}
          highlightLines={liveHighlightLines}
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/chapitre/configuration"
        nextChapterLabel="Chapitre 03 : Configuration SS6"
      />
    </div>
  );
};
