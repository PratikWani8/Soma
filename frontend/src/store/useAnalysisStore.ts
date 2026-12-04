import { create } from 'zustand';
import { 
  AnalysisRecord, 
  HazardMapData, 
  Detection, 
  HazardConfiguration, 
  HazardClassification 
} from '../types';
import { api } from '../services/api';

interface ViewerSettings {
  showBoundingBoxes: boolean;
  showLabels: boolean;
  showConfidence: boolean;
  showHazardGrid: boolean;
  hazardOpacity: number;
  minConfidenceFilter: number;
  hazardFilter: 'ALL' | HazardClassification;
  cursorCoordinates: { x: number; y: number } | null;
}

interface AnalysisState {
  currentAnalysis: AnalysisRecord | null;
  hazardMap: HazardMapData | null;
  detections: Detection[];
  selectedDetection: Detection | null;
  isLoading: boolean;
  error: string | null;

  viewerSettings: ViewerSettings;
  hazardConfig: HazardConfiguration;

  // Actions
  setCurrentAnalysis: (analysis: AnalysisRecord | null) => void;
  setHazardMap: (map: HazardMapData | null) => void;
  setDetections: (detections: Detection[]) => void;
  setSelectedDetection: (detection: Detection | null) => void;
  updateViewerSettings: (settings: Partial<ViewerSettings>) => void;
  updateHazardConfig: (config: Partial<HazardConfiguration>) => void;
  
  loadAnalysis: (id: string) => Promise<void>;
  recalculateHazard: () => Promise<void>;
  resetViewer: () => void;
}

const defaultHazardConfig: HazardConfiguration = {
  targetVehicle: 'lander',
  weights: { size: 0.50, density: 0.35, proximity: 0.15 },
  vehicleParams: {
    criticalBoulderDiameterM: 1.2,
    maxAcceptableDensityM2: 0.015,
    exclusionRadiusM: 15.0,
  },
  thresholds: {
    safeMaxScore: 29,
    cautionMaxScore: 59,
  },
};

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  currentAnalysis: null,
  hazardMap: null,
  detections: [],
  selectedDetection: null,
  isLoading: false,
  error: null,

  viewerSettings: {
    showBoundingBoxes: true,
    showLabels: true,
    showConfidence: true,
    showHazardGrid: true,
    hazardOpacity: 0.35,
    minConfidenceFilter: 0.25,
    hazardFilter: 'ALL',
    cursorCoordinates: null,
  },

  hazardConfig: defaultHazardConfig,

  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  setHazardMap: (hazardMap) => set({ hazardMap }),
  setDetections: (detections) => set({ detections }),
  setSelectedDetection: (selectedDetection) => set({ selectedDetection }),
  
  updateViewerSettings: (newSettings) =>
    set((state) => ({
      viewerSettings: { ...state.viewerSettings, ...newSettings },
    })),

  updateHazardConfig: (newConfig) =>
    set((state) => ({
      hazardConfig: { ...state.hazardConfig, ...newConfig },
    })),

  loadAnalysis: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getAnalysis(id);
      const detRes = await api.getDetections(id, { limit: 1000 });

      set({
        currentAnalysis: data.analysis,
        hazardMap: data.hazardMap,
        detections: detRes.detections || [],
        hazardConfig: data.hazardMap?.hazardConfiguration || defaultHazardConfig,
        isLoading: false,
      });
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.response?.data?.message || err.message || 'Failed to load analysis' 
      });
    }
  },

  recalculateHazard: async () => {
    const { currentAnalysis, hazardConfig } = get();
    if (!currentAnalysis) return;

    set({ isLoading: true });
    try {
      const result = await api.recalculateHazard(currentAnalysis._id, hazardConfig);
      const detRes = await api.getDetections(currentAnalysis._id, { limit: 1000 });

      set({
        currentAnalysis: result.analysis,
        hazardMap: result.hazardMap,
        detections: detRes.detections || [],
        isLoading: false,
      });
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.response?.data?.message || err.message || 'Recalculation failed' 
      });
    }
  },

  resetViewer: () => {
    set((state) => ({
      viewerSettings: {
        ...state.viewerSettings,
        showBoundingBoxes: true,
        showLabels: true,
        showConfidence: true,
        showHazardGrid: true,
        hazardOpacity: 0.35,
        minConfidenceFilter: 0.25,
        hazardFilter: 'ALL',
      },
      selectedDetection: null,
    }));
  },
}));
