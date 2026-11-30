import React, { useState } from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { HTTP_BASIC_SIMULATION } from '../../data/simulations';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { SimulationPlayer } from '../../components/simulation/SimulationPlayer';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { AlertTriangle, ArrowLeftRight } from 'lucide-react';

const chapter = CHAPTERS[3];

function safeEncodeBase64(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary);
  } catch {
    return '';
  }
}

function safeDecodeBase64(b64: string): { ok: boolean; text: string } {
  try {
    const binary = atob(b64.trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return { ok: true, text: new TextDecoder().decode(bytes) };
  } catch {
    return { ok: false, text: 'Chaine Base64 invalide' };
  }
}

export const Chapter4HttpBasic: React.FC = () => {
  const liveHighlightLines = useSimulationStore((s) => s.liveHighlightLines);

  const [username, setUsername] = useState('camille.client');
  const [password, setPassword] = useState('ClientEventPro2026!');
  const [rawBase64Input, setRawBase64Input] = useState(
    safeEncodeBase64('camille.client:ClientEventPro2026!')
  );

  const combined = `${username}:${password}`;
  const encoded = safeEncodeBase64(combined);
  const decodedPreview = safeDecodeBase64(rawBase64Input);

  const handleCredsChange = (nextUser: string, nextPass: string) => {
    setUsername(nextUser);
    setPassword(nextPass);
    setRawBase64Input(safeEncodeBase64(`${nextUser}:${nextPass}`));
  };

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Section 1 : 10-Step Simulation */}
      <section id="basic-sim" className="space-y-4 scroll-mt-20">
        <SimulationPlayer
          simulation={HTTP_BASIC_SIMULATION}
          diagramHeightClass="h-[380px] md:h-[430px]"
        />
      </section>

      {/* Section 2 : Live Base64 Encoder/Decoder */}
      <section id="base64-lab" className="space-y-5 scroll-mt-20">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Simulateur d’encodage et de decodage Base64
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Modifiez l’identifiant, le mot de passe ou directement la chaine Base64 pour observer la construction du header HTTP.
          </p>
        </div>

        {/* Critical Warning */}
        <div className="rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <div className="font-semibold text-amber-800 dark:text-amber-300">
              Base64 n’est PAS un chiffrement — HTTPS est indispensable
            </div>
            <p>
              Base64 est un encodage deterministe et reversible sans aucune cle secrete. Quiconque intercepte l’en-tete <code className="font-mono">Authorization: Basic</code> sur un reseau non chiffre lit immediatement votre mot de passe. HTTP Basic ne doit jamais etre utilise sans TLS (HTTPS).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Encoder */}
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Encodage client → Header HTTP
              </h3>
              <ArrowLeftRight className="w-4 h-4 text-slate-400" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => handleCredsChange(e.target.value, password)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">Password</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => handleCredsChange(username, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                1. Concatenation (<code className="font-mono">username:password</code>) :
              </div>
              <div className="font-mono text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] break-all text-slate-800 dark:text-slate-200">
                {combined}
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                2. Header HTTP envoye :
              </div>
              <div className="font-mono text-xs px-3 py-2 rounded-lg bg-[#6DB33F]/10 border border-[#6DB33F]/30 break-all text-[#4B8325] dark:text-[#6DB33F]">
                Authorization: Basic {encoded}
              </div>
            </div>
          </div>

          {/* Decoder */}
          <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Decodage cote serveur (BasicAuthenticationFilter)
            </h3>

            <div className="space-y-1">
              <label className="text-xs text-slate-500 dark:text-slate-400">
                Collez ou modifiez une chaine Base64 :
              </label>
              <textarea
                rows={3}
                value={rawBase64Input}
                onChange={(e) => setRawBase64Input(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Resultat decode instantanement (sans cle) :
              </div>
              <div
                className={`font-mono text-xs px-3 py-2.5 rounded-lg border break-all ${
                  decodedPreview.ok
                    ? 'border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-900 dark:text-slate-100'
                    : 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                }`}
              >
                {decodedPreview.text}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 : WWW-Authenticate & Java Code */}
      <section id="status-challenge" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Challenge WWW-Authenticate &amp; Configuration Java
        </h2>
        <JavaCodePanel
          code={HTTP_BASIC_SIMULATION.javaCode}
          fileName={HTTP_BASIC_SIMULATION.javaFileName}
          highlightLines={liveHighlightLines}
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/chapitre/password-encoding"
        nextChapterLabel="Chapitre 05 : Password Encoding"
      />
    </div>
  );
};
