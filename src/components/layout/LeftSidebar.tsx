import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Circle, TerminalSquare, BookOpen, Award, RotateCcw } from 'lucide-react';
import { CHAPTERS, EVENTPRO_LAB_META, ALL_MODULES } from '../../data/curriculum';
import { useProgressStore } from '../../stores/useProgressStore';
import { useUiStore } from '../../stores/useUiStore';

export const LeftSidebar: React.FC = () => {
  const location = useLocation();
  const { completedChapters, completedSimulations, resetProgress } = useProgressStore();
  const { setMobileNavOpen } = useUiStore();

  const renderModuleLink = (mod: typeof ALL_MODULES[number], isLab = false) => {
    const isActive = location.pathname === mod.route;
    const isDone = completedChapters.includes(mod.id);

    return (
      <div key={mod.id} className="space-y-1">
        <Link
          to={mod.route}
          onClick={() => setMobileNavOpen(false)}
          className={`group flex items-start gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            isActive
              ? 'bg-[#6DB33F]/12 text-[#4B8325] dark:text-[#6DB33F] font-medium'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
          }`}
        >
          <span className="mt-0.5 shrink-0">
            {isDone ? (
              <CheckCircle2 className="w-4 h-4 text-[#6DB33F]" />
            ) : isLab ? (
              <TerminalSquare className="w-4 h-4 text-slate-400 group-hover:text-[#6DB33F]" />
            ) : (
              <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] opacity-70">{mod.number}</span>
              <span className="truncate">{mod.shortTitle}</span>
            </div>
          </div>
        </Link>

        {isActive && mod.subsections.length > 0 && (
          <div className="pl-9 pr-2 py-1 space-y-1">
            {mod.subsections.map((sub) => (
              <a
                key={sub.id}
                href={`#${sub.id}`}
                onClick={() => setMobileNavOpen(false)}
                className="block py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 truncate transition-colors"
              >
                {sub.title}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className="h-full flex flex-col justify-between p-4 overflow-y-auto">
      <div className="space-y-6">
        <div>
          <Link
            to="/"
            onClick={() => setMobileNavOpen(false)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Vue d’ensemble de l’academie</span>
          </Link>
        </div>

        <div className="space-y-1.5">
          <div className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Parcours Spring Security 6
          </div>
          <div className="space-y-0.5">
            {CHAPTERS.map((ch) => renderModuleLink(ch, false))}
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-[#232936]">
          <div className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Projet Fil Rouge
          </div>
          {renderModuleLink(EVENTPRO_LAB_META, true)}
        </div>
      </div>

      {/* Progression & Badges Summary */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#232936] space-y-3">
        <div className="px-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              <Award className="w-3.5 h-3.5 text-[#6DB33F]" />
              <span>Progression</span>
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {completedChapters.length}/{ALL_MODULES.length}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Simulations completees : <span className="font-mono tabular-nums">{completedSimulations.length}</span>
          </div>
        </div>

        {completedChapters.length > 0 && (
          <button
            type="button"
            onClick={resetProgress}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reinitialiser la progression</span>
          </button>
        )}
      </div>
    </nav>
  );
};
