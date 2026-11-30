import React from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { FORM_LOGIN_SIMULATION } from '../../data/simulations';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { SimulationPlayer } from '../../components/simulation/SimulationPlayer';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { Info } from 'lucide-react';

const chapter = CHAPTERS[6];

export const Chapter7FormLogin: React.FC = () => {
  const liveHighlightLines = useSimulationStore((s) => s.liveHighlightLines);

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

      {/* Comparison Table HTTP Basic vs Form Login */}
      <section id="basic-vs-form" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Comparatif interactif : HTTP Basic vs Form Login
        </h2>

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
          highlightLines={liveHighlightLines}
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
