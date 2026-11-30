import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS } from '../../data/curriculum';
import { ChapterHeader } from '../../components/pedagogy/ChapterHeader';
import { JavaCodePanel } from '../../components/code/JavaCodePanel';
import { InteractiveQuiz } from '../../components/pedagogy/InteractiveQuiz';
import { useSimulationStore } from '../../stores/useSimulationStore';
import { RefreshCw, CheckCircle2, XCircle, Info } from 'lucide-react';
import { BCryptFlowDiagram } from '../../components/diagrams/ChapterDiagrams';

const chapter = CHAPTERS[4];

const B64_ALPHABET = './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function randomSalt22(): string {
  let out = '';
  for (let i = 0; i < 22; i++) {
    out += B64_ALPHABET[Math.floor(Math.random() * B64_ALPHABET.length)];
  }
  return out;
}

// Deterministic pedagogical BCrypt-formatted demonstration (clearly labeled in UI as pedagogical representation)
function pedagogicalBcryptDemo(password: string, cost: number, salt: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const seed = `${cost}:${salt}:${password}`;
  for (let round = 0; round < Math.min(cost * 4, 64); round++) {
    for (let i = 0; i < seed.length; i++) {
      h1 ^= seed.charCodeAt(i) + round;
      h1 = Math.imul(h1, 0x01000193);
      h2 = Math.imul(h2 ^ h1, 0x85ebca6b);
    }
  }
  let digest = '';
  let state = (h1 ^ h2) >>> 0;
  for (let i = 0; i < 31; i++) {
    state = (Math.imul(state, 1664525) + 1013904223 + i) >>> 0;
    digest += B64_ALPHABET[state % B64_ALPHABET.length];
  }
  const costStr = cost < 10 ? `0${cost}` : `${cost}`;
  return `$2a$${costStr}$${salt}${digest}`;
}

const PASSWORD_ENCODER_JAVA = `@Configuration
public class PasswordEncoderConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        // Facteur de cout 10 par defaut (2^10 = 1024 iterations)
        return new BCryptPasswordEncoder(10);
    }

    // Alternative recommandee pour gerer plusieurs algorithmes ({bcrypt}, {argon2}...)
    public PasswordEncoder delegatingEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}`;

export const Chapter5PasswordEncoding: React.FC = () => {
  const { setCustomCodeView, syncStepSnapshot } = useSimulationStore();

  const [rawPassword, setRawPassword] = useState('OrgaEventPro2026!');
  const [costFactor, setCostFactor] = useState(10);
  const [saltA, setSaltA] = useState('N9qo8uLOickgx2ZMRZoMye');
  const [saltB, setSaltB] = useState('X7kLmP2qRt9VwYz3AbCdEf');
  const [verifyInput, setVerifyInput] = useState('OrgaEventPro2026!');
  const [selectedPrefix, setSelectedPrefix] = useState<'{bcrypt}' | '{argon2}' | '{pbkdf2}' | '{noop}'>('{bcrypt}');

  const hashA = pedagogicalBcryptDemo(rawPassword, costFactor, saltA);
  const hashB = pedagogicalBcryptDemo(rawPassword, costFactor, saltB);

  // Parse Hash A anatomy
  const algoVersion = hashA.slice(0, 4); // $2a$
  const costPart = hashA.slice(4, 7); // 10$
  const saltPart = hashA.slice(7, 29); // 22 chars
  const digestPart = hashA.slice(29); // 31 chars

  const matchesResult = verifyInput === rawPassword && rawPassword.length > 0;
  const estimatedMs = Math.round(Math.pow(2, costFactor - 6) * 5.5);
  const highlightLines = useMemo(
    () => (selectedPrefix === '{bcrypt}' ? [4, 5, 6, 7] : [10, 11, 12]),
    [selectedPrefix]
  );

  useEffect(() => {
    setCustomCodeView(PASSWORD_ENCODER_JAVA, 'PasswordEncoderConfig.java', highlightLines);
    syncStepSnapshot({
      componentId: matchesResult ? 'password-encoder' : 'dao-auth-provider',
      payload: {
        direction: 'internal',
        method: 'POST',
        path: '/api/v1/auth/me',
        statusCode: matchesResult ? 200 : 401,
        statusText: matchesResult ? 'OK' : 'Unauthorized',
        headers: {
          'PasswordEncoder-Algo': selectedPrefix,
          'BCrypt-Cost-Factor': String(costFactor),
          ...(matchesResult ? {} : { 'WWW-Authenticate': 'Basic realm="EventPro API"' }),
        },
        body: matchesResult
          ? `matches(raw, "${hashA.slice(0, 29)}...") -> true`
          : `BadCredentialsException: matches() a retourne false`,
      },
      context: {
        authenticated: matchesResult,
        principal: matchesResult ? 'marc.orga' : null,
        authorities: matchesResult ? ['ROLE_ORGANISATEUR'] : [],
        credentialsCleared: matchesResult,
        authenticationType: matchesResult
          ? 'UsernamePasswordAuthenticationToken (authenticated=true)'
          : 'UsernamePasswordAuthenticationToken (rejected)',
        sessionPolicy: 'STATELESS',
        note: matchesResult
          ? `DaoAuthenticationProvider valide le hash BCrypt (cout ${costFactor}, ~${estimatedMs}ms) puis appelle eraseCredentials().`
          : 'BCryptPasswordEncoder.matches() retourne false : ProviderManager leve BadCredentialsException (-> HTTP 401).',
      },
      databaseTrace: {
        engine: 'PostgreSQL 16 (EventPro DB)',
        operation: 'SELECT',
        sql: 'SELECT username, password_hash, role FROM users WHERE username = $1;',
        params: ['marc.orga'],
        rowCount: 1,
        executionMs: 3,
        returnedRecord: `password_hash = "${selectedPrefix === '{bcrypt}' ? '' : selectedPrefix}${hashA}"`,
        note: 'Le mot de passe en clair n’est jamais stocke ni compare en SQL : la verification se fait en memoire Java.',
      },
      highlightLines,
    });
  }, [setCustomCodeView, syncStepSnapshot, matchesResult, selectedPrefix, costFactor, hashA, estimatedMs]);

  const prefixInfo: Record<string, string> = {
    '{bcrypt}': 'Standard eprouve dans Spring Security. Utilise Blowfish + salt 128 bits integre.',
    '{argon2}': 'Vainqueur du Password Hashing Competition. Resistant aux GPU/ASIC grace a son cout memoire.',
    '{pbkdf2}': 'Standard NIST souvent exige dans les environnements gouvernementaux/FIPS.',
    '{noop}': 'Aucun hachage (texte en clair) ! Strictement reserve aux tests unitaires locaux.',
  };

  return (
    <div className="space-y-12">
      <ChapterHeader chapter={chapter} />

      {/* Pedagogical Disclaimer */}
      <div className="rounded-xl border border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/20 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <span className="font-semibold text-sky-700 dark:text-sky-300">
            Note sur la demonstration visuelle :{' '}
          </span>
          Les empreintes affichees dans cet atelier utilisent une <strong>representation pedagogique simplifiee</strong> au format exact BCrypt (<code className="font-mono">$2a$cost$salt+hash</code>) afin d’illustrer instantanement le salage et le facteur de cout sans bloquer l’interface. En production Java, <code className="font-mono">BCryptPasswordEncoder</code> execute l’algorithme cryptographique Blowfish complet.
        </div>
      </div>

      {/* Section 1 : BCrypt Anatomy, Salt & Cost Factor */}
      <section id="bcrypt-lab" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Laboratoire BCryptPasswordEncoder : Salage &amp; Facteur de cout
        </h2>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Mot de passe en clair (<code className="font-mono">rawPassword</code>)
              </label>
              <input
                type="text"
                value={rawPassword}
                onChange={(e) => setRawPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-slate-600 dark:text-slate-300">
                  Facteur de cout (Cost / Strength) : <span className="font-mono font-bold text-[#6DB33F]">{costFactor}</span>
                </label>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {Math.pow(2, costFactor).toLocaleString('fr-FR')} iterations · ~{estimatedMs} ms
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={14}
                value={costFactor}
                onChange={(e) => setCostFactor(Number(e.target.value))}
                className="w-full accent-[#6DB33F] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>4 (rapide / faible)</span>
                <span>10 (defaut Spring)</span>
                <span>14 (tres lent)</span>
              </div>
            </div>
          </div>

          {/* Visual Anatomy of Hash */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Anatomie visuelle d’une empreinte BCrypt (60 caracteres) :
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] font-mono text-xs sm:text-sm break-all leading-relaxed">
              <span className="text-sky-600 dark:text-sky-400 font-semibold" title="Version BCrypt">
                {algoVersion}
              </span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold" title="Facteur de cout">
                {costPart}
              </span>
              <span className="text-purple-600 dark:text-purple-400 font-semibold" title="Salt aleatoire 22 caracteres">
                {saltPart}
              </span>
              <span className="text-[#528E2B] dark:text-[#6DB33F] font-semibold" title="Empreinte calculee 31 caracteres">
                {digestPart}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="p-2 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <strong>$2a$</strong> · Algorithme BCrypt
              </div>
              <div className="p-2 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <strong>{costPart.replace('$', '')}</strong> · Cout (2^{costFactor} tours)
              </div>
              <div className="p-2 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">
                <strong>22 car.</strong> · Salt aleatoire unique
              </div>
              <div className="p-2 rounded bg-[#6DB33F]/15 text-[#4B8325] dark:text-[#6DB33F]">
                <strong>31 car.</strong> · Hash resultant
              </div>
            </div>
          </div>

          {/* Random Salting Comparison */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#232936] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Demonstration du salage aleatoire (2 appels a <code className="font-mono">encode()</code> sur le meme mot de passe) :
              </div>
              <button
                type="button"
                onClick={() => {
                  setSaltA(randomSalt22());
                  setSaltB(randomSalt22());
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#262C3A] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerer les salts</span>
              </button>
            </div>

            <div className="space-y-2 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] break-all">
                <span className="text-slate-400 mr-2">Appel #1 :</span>
                <span className="text-slate-800 dark:text-slate-200">{hashA}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232936] break-all">
                <span className="text-slate-400 mr-2">Appel #2 :</span>
                <span className="text-slate-800 dark:text-slate-200">{hashB}</span>
              </div>
            </div>
          </div>
        </div>

        <BCryptFlowDiagram
          cost={costFactor}
          salt={saltPart}
          matches={matchesResult}
        />
      </section>

      {/* Section 2 : matches() Verifier */}
      <section id="matches-demo" className="space-y-4 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Simulateur de verification <code className="font-mono text-base">matches(raw, encoded)</code>
        </h2>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Lors de la connexion, <code className="font-mono">DaoAuthenticationProvider</code> ne dechiffre jamais le hash stocke en base (c’est impossible). Il extrait le salt <code className="font-mono text-purple-500">{saltPart}</code> du hash stocke, rehache le mot de passe saisi avec ce meme salt et compare les deux resultats en temps constant.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Mot de passe tente lors du login :
              </label>
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div
              className={`px-4 py-2.5 rounded-lg border flex items-center gap-2 text-xs font-mono font-semibold ${
                matchesResult
                  ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300'
              }`}
            >
              {matchesResult ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>matches() -&gt; true (Authentification validee)</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>matches() -&gt; false (BadCredentialsException)</span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 : DelegatingPasswordEncoder & Comparatif */}
      <section id="algo-comparison" className="space-y-5 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. DelegatingPasswordEncoder &amp; Comparatif des algorithmes
        </h2>

        <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
              Prefixe DelegatingPasswordEncoder :
            </span>
            {(['{bcrypt}', '{argon2}', '{pbkdf2}', '{noop}'] as const).map((pref) => (
              <button
                key={pref}
                type="button"
                onClick={() => setSelectedPrefix(pref)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs border cursor-pointer transition-colors ${
                  selectedPrefix === pref
                    ? 'border-[#6DB33F] bg-[#6DB33F]/15 text-[#528E2B] dark:text-[#6DB33F] font-semibold'
                    : 'border-slate-200 dark:border-[#262C3A] bg-slate-50 dark:bg-[#0E1117] text-slate-600 dark:text-slate-300'
                }`}
              >
                {pref}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <code className="font-mono font-semibold text-slate-900 dark:text-white">
              {selectedPrefix}
            </code>{' '}
            — {prefixInfo[selectedPrefix]}
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#0E1117] text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Algorithme</th>
                <th className="py-3 px-4 font-semibold">Salage natif</th>
                <th className="py-3 px-4 font-semibold">Cout reglable</th>
                <th className="py-3 px-4 font-semibold">Resistance GPU</th>
                <th className="py-3 px-4 font-semibold">Verdict Spring Security</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#232936]">
              {[
                { name: 'MD5', salt: 'Non', cost: 'Non', gpu: 'Tres faible (obsolete)', verdict: 'Interdit' },
                { name: 'SHA-256 brut', salt: 'Non', cost: 'Non', gpu: 'Faible (trop rapide)', verdict: 'Inadapte aux mots de passe' },
                { name: 'BCrypt', salt: 'Oui (128 bits)', cost: 'Oui (CPU)', gpu: 'Elevee', verdict: 'Recommande (Standard EventPro)' },
                { name: 'Argon2id', salt: 'Oui', cost: 'Oui (CPU + RAM)', gpu: 'Maximale', verdict: 'Recommande (Etat de l’art)' },
              ].map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                    {row.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.salt}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.cost}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.gpu}</td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {row.verdict}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <JavaCodePanel
          code={PASSWORD_ENCODER_JAVA}
          fileName="PasswordEncoderConfig.java"
          highlightLines={highlightLines}
        />
      </section>

      <InteractiveQuiz
        chapter={chapter}
        nextChapterRoute="/chapitre/csrf-cors-sessions"
        nextChapterLabel="Chapitre 06 : CSRF, CORS & Sessions"
      />
    </div>
  );
};
