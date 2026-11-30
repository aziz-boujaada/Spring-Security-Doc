import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedChapters: string[];
  completedSimulations: string[];
  quizScores: Record<string, { score: number; total: number; answeredIds: Record<string, number> }>;
  lastVisitedRoute: string;
  markChapterCompleted: (chapterId: string) => void;
  toggleChapterCompleted: (chapterId: string) => void;
  markSimulationCompleted: (simId: string) => void;
  recordQuizAnswer: (chapterId: string, questionId: string, selectedIndex: number, isCorrect: boolean, totalQuestions: number) => void;
  setLastVisitedRoute: (route: string) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedChapters: [],
      completedSimulations: [],
      quizScores: {},
      lastVisitedRoute: '/chapitre/fondamentaux',
      markChapterCompleted: (chapterId) => {
        const current = get().completedChapters;
        if (!current.includes(chapterId)) {
          set({ completedChapters: [...current, chapterId] });
        }
      },
      toggleChapterCompleted: (chapterId) => {
        const current = get().completedChapters;
        if (current.includes(chapterId)) {
          set({ completedChapters: current.filter((id) => id !== chapterId) });
        } else {
          set({ completedChapters: [...current, chapterId] });
        }
      },
      markSimulationCompleted: (simId) => {
        const current = get().completedSimulations;
        if (!current.includes(simId)) {
          set({ completedSimulations: [...current, simId] });
        }
      },
      recordQuizAnswer: (chapterId, questionId, selectedIndex, _isCorrect, totalQuestions) => {
        const currentScores = get().quizScores;
        const existing = currentScores[chapterId] ?? { score: 0, total: totalQuestions, answeredIds: {} };
        const updatedAnswers = { ...existing.answeredIds, [questionId]: selectedIndex };
        // Score will be computed cleanly by caller or stored accurately
        set({
          quizScores: {
            ...currentScores,
            [chapterId]: {
              ...existing,
              total: totalQuestions,
              answeredIds: updatedAnswers,
            },
          },
        });
      },
      setLastVisitedRoute: (route) => set({ lastVisitedRoute: route }),
      resetProgress: () =>
        set({
          completedChapters: [],
          completedSimulations: [],
          quizScores: {},
          lastVisitedRoute: '/chapitre/fondamentaux',
        }),
    }),
    {
      name: 'spring-academy-progress',
    }
  )
);
