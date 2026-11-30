import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TopBar } from './TopBar';
import { LeftSidebar } from './LeftSidebar';
import { RightInspector } from './RightInspector';
import { SearchModal } from './SearchModal';
import { useUiStore } from '../../stores/useUiStore';
import { useProgressStore } from '../../stores/useProgressStore';
import { X } from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const {
    leftSidebarOpen,
    rightInspectorOpen,
    mobileNavOpen,
    setMobileNavOpen,
    mobileInspectorOpen,
    setMobileInspectorOpen,
  } = useUiStore();
  const setLastVisitedRoute = useProgressStore((s) => s.setLastVisitedRoute);

  useEffect(() => {
    if (!isHome) {
      setLastVisitedRoute(location.pathname);
    }
    setMobileInspectorOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, isHome, setLastVisitedRoute, setMobileInspectorOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0D11] text-slate-900 dark:text-slate-100">
      <TopBar />
      <SearchModal />

      {isHome ? (
        <main className="flex-1 lab-grid-bg">{children}</main>
      ) : (
        <div className="flex-1 flex relative">
          {/* Desktop Left Sidebar */}
          {leftSidebarOpen && (
            <aside className="hidden lg:block w-56 xl:w-60 shrink-0 border-r border-slate-200 dark:border-[#232936] bg-white dark:bg-[#0E1117] sticky top-14 h-[calc(100vh-3.5rem)]">
              <LeftSidebar />
            </aside>
          )}

          {/* Mobile Drawer Left Sidebar */}
          {mobileNavOpen && (
            <div className="fixed inset-0 z-40 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/60"
                onClick={() => setMobileNavOpen(false)}
              />
              <div className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-[#0E1117] border-r border-slate-200 dark:border-[#232936] z-50 flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#232936]">
                  <span className="font-display text-sm font-semibold">Programme</span>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    aria-label="Fermer le menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <LeftSidebar />
                </div>
              </div>
            </div>
          )}

          {/* Central Workspace Stage */}
          <main className="flex-1 min-w-0 lab-grid-bg">
            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-16">
              {children}
            </div>
          </main>

          {/* Desktop Right Contextual Inspector */}
          {rightInspectorOpen && (
            <div className="hidden lg:block w-72 xl:w-80 shrink-0 border-l border-slate-200 dark:border-[#232936] sticky top-14 h-[calc(100vh-3.5rem)]">
              <RightInspector />
            </div>
          )}

          {/* Mobile / Tablet Slide-over Inspector Drawer */}
          {mobileInspectorOpen && (
            <div className="fixed inset-0 z-40 lg:hidden flex justify-end">
              <div
                className="fixed inset-0 bg-black/60"
                onClick={() => setMobileInspectorOpen(false)}
              />
              <div className="relative w-96 max-w-[92vw] h-full bg-white dark:bg-[#0E1117] border-l border-slate-200 dark:border-[#232936] z-50 flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#232936]">
                  <span className="font-display text-sm font-semibold">Inspecteur technique</span>
                  <button
                    type="button"
                    onClick={() => setMobileInspectorOpen(false)}
                    className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    aria-label="Fermer l'inspecteur"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <RightInspector />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
