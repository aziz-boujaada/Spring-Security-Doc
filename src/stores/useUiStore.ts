import { create } from 'zustand';

interface UiState {
  leftSidebarOpen: boolean;
  rightInspectorOpen: boolean;
  searchOpen: boolean;
  mobileNavOpen: boolean;
  mobileInspectorOpen: boolean;
  toggleLeftSidebar: () => void;
  toggleRightInspector: () => void;
  setLeftSidebarOpen: (open: boolean) => void;
  setRightInspectorOpen: (open: boolean) => void;
  toggleFocusMode: () => void;
  setSearchOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  setMobileInspectorOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  leftSidebarOpen: true,
  rightInspectorOpen: false,
  searchOpen: false,
  mobileNavOpen: false,
  mobileInspectorOpen: false,
  toggleLeftSidebar: () => set((s) => ({ leftSidebarOpen: !s.leftSidebarOpen })),
  toggleRightInspector: () => set((s) => ({ rightInspectorOpen: !s.rightInspectorOpen })),
  setLeftSidebarOpen: (leftSidebarOpen) => set({ leftSidebarOpen }),
  setRightInspectorOpen: (rightInspectorOpen) => set({ rightInspectorOpen }),
  toggleFocusMode: () => {
    const { leftSidebarOpen, rightInspectorOpen } = get();
    const anyOpen = leftSidebarOpen || rightInspectorOpen;
    set({
      leftSidebarOpen: !anyOpen,
      rightInspectorOpen: !anyOpen,
    });
  },
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setMobileInspectorOpen: (mobileInspectorOpen) => set({ mobileInspectorOpen }),
}));
