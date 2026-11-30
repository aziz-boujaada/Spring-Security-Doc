import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useUiStore } from '../../stores/useUiStore';
import { ALL_MODULES } from '../../data/curriculum';
import { COMPONENTS_CATALOG } from '../../data/componentsCatalog';
import { useSimulationStore } from '../../stores/useSimulationStore';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen } = useUiStore();
  const selectComponent = useSimulationStore((s) => s.selectComponent);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const q = query.trim().toLowerCase();
  const matchingModules = ALL_MODULES.filter(
    (m) =>
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.subsections.some((s) => s.title.toLowerCase().includes(q))
  );

  const matchingComponents = Object.values(COMPONENTS_CATALOG)
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.javaClass.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    )
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-[#232936]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un chapitre, filtre Spring, concept (ex: BCrypt, 403, CSRF)..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Fermer la recherche"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-3 space-y-4">
          {matchingModules.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Chapitres & Laboratoires
              </div>
              {matchingModules.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    navigate(mod.route);
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {mod.number}. {mod.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {mod.description}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {matchingComponents.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Composants & Classes Java
              </div>
              {matchingComponents.map((comp) => (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => {
                    selectComponent(comp.id, true);
                    navigate('/chapitre/architecture');
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                      {comp.javaClass}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {comp.summary}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{comp.category}</span>
                </button>
              ))}
            </div>
          )}

          {matchingModules.length === 0 && matchingComponents.length === 0 && (
            <p className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
              Aucun resultat trouve pour « {query} ».
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
