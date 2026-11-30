import React, { useState } from 'react';
import { ChapterMeta } from '../../types/academy';
import { useProgressStore } from '../../stores/useProgressStore';
import { CheckCircle2, XCircle, HelpCircle, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface InteractiveQuizProps {
  chapter: ChapterMeta;
  nextChapterRoute?: string;
  nextChapterLabel?: string;
}

export const InteractiveQuiz: React.FC<InteractiveQuizProps> = ({
  chapter,
  nextChapterRoute,
  nextChapterLabel,
}) => {
  const { completedChapters, toggleChapterCompleted, quizScores, recordQuizAnswer } =
    useProgressStore();
  const [openWhatIfId, setOpenWhatIfId] = useState<string | null>(
    chapter.whatIfs[0]?.id ?? null
  );

  const savedQuiz = quizScores[chapter.id];
  const answeredMap = savedQuiz?.answeredIds ?? {};
  const isCompleted = completedChapters.includes(chapter.id);

  const correctCount = chapter.quizzes.reduce((acc, q) => {
    return answeredMap[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  return (
    <div id="validation-quiz" className="space-y-8 pt-6 border-t border-slate-200 dark:border-[#232936] scroll-mt-20">
      {/* Scenarios "Que se passe-t-il si..." */}
      {chapter.whatIfs.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-500" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Scenarios « Que se passe-t-il si... »
            </h3>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-[#232936] rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] overflow-hidden">
            {chapter.whatIfs.map((item) => {
              const isOpen = openWhatIfId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenWhatIfId(isOpen ? null : item.id)}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.prompt}
                    </span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {isOpen ? 'Masquer' : 'Analyser'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 space-y-2 text-sm bg-slate-50/70 dark:bg-[#0E1117]">
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          Consequence :{' '}
                        </span>
                        {item.consequence}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                          Bonne pratique :{' '}
                        </span>
                        {item.recommendation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quiz Interactif */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Verification des acquis
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Score : {correctCount} / {chapter.quizzes.length} bonnes reponses
          </span>
        </div>

        <div className="space-y-4">
          {chapter.quizzes.map((q, qIdx) => {
            const selected = answeredMap[q.id];
            const hasAnswered = selected !== undefined;
            const isRight = selected === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-4 md:p-5 space-y-3"
              >
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  <span className="font-mono text-[#528E2B] dark:text-[#6DB33F] mr-2">
                    0{qIdx + 1}.
                  </span>
                  {q.question}
                </p>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selected === optIdx;
                    const isOptionCorrect = optIdx === q.correctIndex;

                    let style =
                      'border-slate-200 dark:border-[#262C3A] bg-slate-50/50 dark:bg-[#0E1117] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600';

                    if (hasAnswered) {
                      if (isOptionCorrect) {
                        style =
                          'border-emerald-500/70 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                      } else if (isPicked && !isOptionCorrect) {
                        style =
                          'border-rose-500/70 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          recordQuizAnswer(
                            chapter.id,
                            q.id,
                            optIdx,
                            optIdx === q.correctIndex,
                            chapter.quizzes.length
                          );
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${style}`}
                      >
                        <span>{opt}</span>
                        {hasAnswered && isOptionCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        )}
                        {hasAnswered && isPicked && !isOptionCorrect && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div
                    className={`rounded-lg p-3 text-xs leading-relaxed ${
                      isRight
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200'
                        : 'bg-amber-50/80 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <span className="font-semibold">
                      {isRight ? 'Exact. ' : 'Explication : '}
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Chapter Completion & Navigation Footer */}
      <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Award
            className={`w-5 h-5 ${
              isCompleted ? 'text-[#6DB33F]' : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Badge : {chapter.badgeName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isCompleted
                ? 'Module valide et enregistre dans votre progression.'
                : 'Marquez ce module comme termine pour debloquer le badge.'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleChapterCompleted(chapter.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                : 'bg-[#6DB33F] text-slate-950 hover:bg-[#5FA034]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Chapitre termine' : 'Marquer comme termine'}</span>
          </button>

          {nextChapterRoute && nextChapterLabel && (
            <Link
              to={nextChapterRoute}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#262C3A] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{nextChapterLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
