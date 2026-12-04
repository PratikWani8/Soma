import axios from 'axios';
import { 
  AnalysisRecord, 
  HazardMapData, 
  Detection, 
  HazardConfiguration, 
  ModelMetricsData 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export const api = {
  // System Health
  async checkHealth() {
    const res = await apiClient.get('/health');
    return res.data;
  },

  // Analysis Lifecycle
  async uploadAnalysis(formData: FormData): Promise<{ success: boolean; data: AnalysisRecord }> {
    const res = await apiClient.post('/analysis/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async getAnalysis(id: string): Promise<{ analysis: AnalysisRecord; hazardMap: HazardMapData }> {
    const res = await apiClient.get(`/analysis/${id}`);
    return res.data.data;
  },

  async listAnalyses(params?: { missionId?: string; page?: number; limit?: number }) {
    const res = await apiClient.get('/analysis', { params });
    return res.data.data;
  },

  async deleteAnalysis(id: string) {
    const res = await apiClient.delete(`/analysis/${id}`);
    return res.data;
  },

  async startAnalysis(id: string) {
    const res = await apiClient.post(`/analysis/${id}/start`);
    return res.data.data;
  },

  // Detections
  async getDetections(
    analysisId: string, 
    params?: { 
      minConfidence?: number; 
      hazardCategory?: string; 
      search?: string; 
      sort?: string; 
      order?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ detections: Detection[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const res = await apiClient.get(`/analysis/${analysisId}/detections`, { params });
    return res.data.data;
  },

  // Hazard Engine
  async getHazardMap(analysisId: string): Promise<HazardMapData> {
    const res = await apiClient.get(`/analysis/${analysisId}/hazard-map`);
    return res.data.data;
  },

  async recalculateHazard(
    analysisId: string, 
    config: HazardConfiguration
  ): Promise<{ analysis: AnalysisRecord; hazardMap: HazardMapData }> {
    const res = await apiClient.post(`/analysis/${analysisId}/hazard/recalculate`, config);
    return res.data.data;
  },

  // Model & Evaluation Metrics
  async getModelStatus() {
    const res = await apiClient.get('/model/status');
    return res.data.data;
  },

  async getModelMetrics(): Promise<ModelMetricsData | null> {
    const res = await apiClient.get('/model/metrics');
    return res.data.data;
  },

  // URLs for direct media & export downloads
  getImageUrl(analysisId: string): string {
    return `${API_BASE_URL}/analysis/${analysisId}/image`;
  },

  getExportCsvUrl(analysisId: string): string {
    return `${API_BASE_URL}/analysis/${analysisId}/export/csv`;
  },

  getExportJsonUrl(analysisId: string): string {
    return `${API_BASE_URL}/analysis/${analysisId}/export/json`;
  },
};
