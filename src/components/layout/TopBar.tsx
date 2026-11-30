import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Maximize2,
  Menu,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';
import { useProgressStore } from '../../stores/useProgressStore';
import { useUiStore } from '../../stores/useUiStore';
import { ALL_MODULES } from '../../data/curriculum';

export const TopBar: React.FC = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const { theme, toggleTheme } = useThemeStore();
  const completedChapters = useProgressStore((s) => s.completedChapters);
  const {
    leftSidebarOpen,
    rightInspectorOpen,
    toggleLeftSidebar,
    toggleRightInspector,
    toggleFocusMode,
    setSearchOpen,
    setMobileNavOpen,
    mobileNavOpen,
    setMobileInspectorOpen,
    mobileInspectorOpen,
  } = useUiStore();

  const progressPct = Math.round((completedChapters.length / ALL_MODULES.length) * 100);

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200 dark:border-[#232936] bg-white/95 dark:bg-[#0E1117]/95 backdrop-blur-sm px-4 flex items-center justify-between gap-4">
      {/* Left: Brand & Mobile Nav */}
      <div className="flex items-center gap-3 min-w-0">
        {!isHome && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            aria-label="Ouvrir le sommaire"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {!isHome && (
          <button
            type="button"
            onClick={toggleLeftSidebar}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title={leftSidebarOpen ? 'Masquer le sommaire' : 'Afficher le sommaire'}
            aria-label={leftSidebarOpen ? 'Masquer le sommaire' : 'Afficher le sommaire'}
          >
            {leftSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        )}

        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          <ShieldCheck className="w-5 h-5 text-[#6DB33F] shrink-0" />
          <span className="hidden sm:inline">Spring Security — Interactive Academy</span>
          <span className="sm:hidden">Spring Security</span>
        </Link>
      </div>

      {/* Center: Quick Nav & Search */}
      <div className="hidden md:flex items-center gap-5">
        <Link
          to="/chapitre/fondamentaux"
          className={`text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            location.pathname.startsWith('/chapitre')
              ? 'text-[#528E2B] dark:text-[#6DB33F]'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Programme (7 chapitres)
        </Link>
        <Link
          to="/eventpro-lab"
          className={`text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            location.pathname === '/eventpro-lab'
              ? 'text-[#528E2B] dark:text-[#6DB33F]'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          EventPro Security Lab
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C] text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Rechercher</span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-[#1D2330] text-slate-600 dark:text-slate-300">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Progression, Panel Toggles, Theme */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          aria-label="Rechercher"
        >
          <Search className="w-4 h-4" />
        </button>

        {!isHome && (
          <button
            type="button"
            onClick={() => setMobileInspectorOpen(!mobileInspectorOpen)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#232936] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap"
          >
            <Cpu className="w-3.5 h-3.5 text-[#6DB33F]" />
            <span>Inspecteur</span>
          </button>
        )}

        <div
          className="hidden sm:flex items-center gap-2.5 pr-1"
          title={`${completedChapters.length} modules termines sur ${ALL_MODULES.length}`}
        >
          <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-[#232936] overflow-hidden">
            <div
              className="h-full bg-[#6DB33F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
            {progressPct}%
          </span>
        </div>

        {!isHome && (
          <>
            <button
              type="button"
              onClick={toggleFocusMode}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Masquer ou afficher les panneaux lateraux"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{leftSidebarOpen || rightInspectorOpen ? 'Plein ecran' : 'Afficher panneaux'}</span>
            </button>

            <button
              type="button"
              onClick={toggleRightInspector}
              className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rightInspectorOpen
                  ? 'border-[#6DB33F]/60 bg-[#6DB33F]/10 text-[#4B8325] dark:text-[#6DB33F]'
                  : 'border-slate-200 dark:border-[#232936] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
              title={rightInspectorOpen ? 'Masquer l’inspecteur' : 'Afficher l’inspecteur'}
              aria-label={rightInspectorOpen ? 'Masquer l’inspecteur' : 'Afficher l’inspecteur'}
            >
              {rightInspectorOpen ? (
                <PanelRightClose className="w-3.5 h-3.5" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5" />
              )}
              <span>Inspecteur</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-[#232936] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
          aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
