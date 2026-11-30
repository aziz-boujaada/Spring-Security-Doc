import React from 'react';
import { Link } from 'react-router-dom';
import { ChapterMeta } from '../../types/academy';
import { ALL_MODULES } from '../../data/curriculum';
import { Clock, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProgressStore } from '../../stores/useProgressStore';
import { ConceptPedagogyPanel } from './ConceptPedagogyPanel';

interface ChapterHeaderProps {
  chapter: ChapterMeta;
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({ chapter }) => {
  const completedChapters = useProgressStore((s) => s.completedChapters);
  const isDone = completedChapters.includes(chapter.id);

  const currentIndex = ALL_MODULES.findIndex((m) => m.id === chapter.id);
  const prevModule = currentIndex > 0 ? ALL_MODULES[currentIndex - 1] : null;
  const nextModule =
    currentIndex >= 0 && currentIndex < ALL_MODULES.length - 1
      ? ALL_MODULES[currentIndex + 1]
      : null;

  return (
    <header className="pb-6 border-b border-slate-200 dark:border-[#232936] space-y-5">
      {/* Top Visual Stepper + Prev/Next Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Progression des modules"
          className="flex items-center gap-1 overflow-x-auto py-0.5"
        >
          {ALL_MODULES.map((mod) => {
            const active = mod.id === chapter.id;
            const done = completedChapters.includes(mod.id);
            return (
              <Link
                key={mod.id}
                to={mod.route}
                title={`${mod.number}. ${mod.title}`}
                className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'border-[#6DB33F] bg-[#6DB33F] text-slate-950 font-semibold'
                    : done
                      ? 'border-[#6DB33F]/40 bg-[#6DB33F]/10 text-[#4B8325] dark:text-[#6DB33F]'
                      : 'border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mod.number}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {prevModule && (
            <Link
              to={prevModule.route}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prec.</span>
            </Link>
          )}
          {nextModule && (
            <Link
              to={nextModule.route}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#6DB33F] hover:text-[#528E2B] dark:hover:text-[#6DB33F] transition-colors whitespace-nowrap"
            >
              <span>Suiv. ({nextModule.number})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Metadata & Title */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-[#528E2B] dark:text-[#6DB33F]">
            Module {chapter.number}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{chapter.durationMinutes} min</span>
          </span>
          {isDone && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#528E2B] dark:text-[#6DB33F] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Termine</span>
              </span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          {chapter.title}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {chapter.description}
        </p>
      </div>

      {/* Quick Section Jump Navigation */}
      {chapter.subsections.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
            Acces rapide :
          </span>
          {chapter.subsections.map((sub, idx) => (
            <a
              key={sub.id}
              href={`#${sub.id}`}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#6DB33F] hover:text-[#528E2B] dark:hover:text-[#6DB33F] transition-colors whitespace-nowrap"
            >
              {idx + 1}. {sub.title}
            </a>
          ))}
        </div>
      )}

      {/* Structured Concept Overview & Official References */}
      {chapter.conceptGuide && <ConceptPedagogyPanel guide={chapter.conceptGuide} />}
    </header>
  );
};
