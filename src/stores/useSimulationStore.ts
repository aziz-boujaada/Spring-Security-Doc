import { create } from 'zustand';
import {
  DatabaseQueryTrace,
  HttpPayloadSnapshot,
  SecurityContextSnapshot,
} from '../types/academy';

export type PlaybackSpeed = 0.5 | 1 | 2;
export type InspectorTab = 'component' | 'context' | 'code';

interface SimulationState {
  activeSimId: string | null;
  scenarioId: string;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  selectedComponentId: string | null;
  inspectorTab: InspectorTab;
  livePayload: HttpPayloadSnapshot | null;
  liveContext: SecurityContextSnapshot | null;
  liveDatabaseTrace: DatabaseQueryTrace | null;
  liveJavaCode: string;
  liveJavaFileName: string;
  liveHighlightLines: number[];

  initSimulation: (params: {
    simId: string;
    scenarioId: string;
    totalSteps: number;
    defaultComponentId: string;
    javaCode: string;
    javaFileName: string;
  }) => void;
  setScenario: (scenarioId: string, totalSteps: number) => void;
  setStepIndex: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetSimulation: () => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  selectComponent: (componentId: string, switchTab?: boolean) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  syncStepSnapshot: (params: {
    componentId: string;
    payload: HttpPayloadSnapshot;
    context: SecurityContextSnapshot;
    databaseTrace?: DatabaseQueryTrace | null;
    highlightLines: number[];
  }) => void;
  setCustomCodeView: (code: string, fileName: string, highlightLines?: number[]) => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  activeSimId: null,
  scenarioId: '',
  stepIndex: 0,
  totalSteps: 0,
  isPlaying: false,
  speed: 1,
  selectedComponentId: null,
  inspectorTab: 'component',
  livePayload: null,
  liveContext: null,
  liveDatabaseTrace: null,
  liveJavaCode: '',
  liveJavaFileName: 'SecurityConfig.java',
  liveHighlightLines: [],

  initSimulation: ({ simId, scenarioId, totalSteps, defaultComponentId, javaCode, javaFileName }) =>
    set({
      activeSimId: simId,
      scenarioId,
      stepIndex: 0,
      totalSteps,
      isPlaying: false,
      selectedComponentId: defaultComponentId,
      liveDatabaseTrace: null,
      liveJavaCode: javaCode,
      liveJavaFileName: javaFileName,
      liveHighlightLines: [],
    }),

  setScenario: (scenarioId, totalSteps) =>
    set({
      scenarioId,
      totalSteps,
      stepIndex: 0,
      isPlaying: false,
    }),

  setStepIndex: (index) => {
    const { totalSteps } = get();
    const clamped = Math.max(0, Math.min(index, Math.max(0, totalSteps - 1)));
    set({ stepIndex: clamped });
  },

  nextStep: () => {
    const { stepIndex, totalSteps } = get();
    if (stepIndex < totalSteps - 1) {
      set({ stepIndex: stepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { stepIndex } = get();
    if (stepIndex > 0) {
      set({ stepIndex: stepIndex - 1, isPlaying: false });
    }
  },

  resetSimulation: () => set({ stepIndex: 0, isPlaying: false }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),

  togglePlay: () => {
    const { isPlaying, stepIndex, totalSteps } = get();
    if (!isPlaying && stepIndex >= totalSteps - 1) {
      set({ stepIndex: 0, isPlaying: true });
    } else {
      set({ isPlaying: !isPlaying });
    }
  },

  setSpeed: (speed) => set({ speed }),

  selectComponent: (componentId, switchTab = true) =>
    set((state) => ({
      selectedComponentId: componentId,
      inspectorTab: switchTab ? 'component' : state.inspectorTab,
    })),

  setInspectorTab: (inspectorTab) => set({ inspectorTab }),

  syncStepSnapshot: ({ componentId, payload, context, databaseTrace = null, highlightLines }) =>
    set({
      selectedComponentId: componentId,
      livePayload: payload,
      liveContext: context,
      liveDatabaseTrace: databaseTrace,
      liveHighlightLines: highlightLines,
    }),

  setCustomCodeView: (code, fileName, highlightLines = []) =>
    set({
      liveJavaCode: code,
      liveJavaFileName: fileName,
      liveHighlightLines: highlightLines,
    }),
}));
