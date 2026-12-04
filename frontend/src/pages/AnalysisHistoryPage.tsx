import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, 
  Search, 
  Trash2, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Layers,
  Database,
  Calendar
} from 'lucide-react';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { AnalysisRecord } from '../types';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { api } from '../services/api';

export const AnalysisHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { loadAnalysis } = useAnalysisStore();

  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalyses = async () => {
    setIsLoading(true);
    try {
      const res = await api.listAnalyses({ missionId: search, limit: 50 });
      setAnalyses(res.analyses || []);
    } catch (err) {
      console.error('Failed to list analyses:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, [search]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to permanently delete this lunar mission analysis?')) {
      try {
        await api.deleteAnalysis(id);
        fetchAnalyses();
      } catch (err) {
        alert('Failed to delete analysis');
      }
    }
  };

  const handleOpenAnalysis = async (id: string) => {
    await loadAnalysis(id);
    navigate('/workstation');
  };

  return (
    <WorkstationLayout>
      <div className="h-full overflow-y-auto p-6 max-w-5xl mx-auto font-mono text-xs select-none space-y-6">
        {/* Header & Search */}
        <div className="border-b border-soma-border pb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-1">DATA REPOSITORY</div>
            <h2 className="text-xl font-bold text-soma-primary">Mission Analysis History</h2>
            <p className="text-soma-muted font-sans mt-0.5">
              Review, compare, and reload previous lunar boulder hazard mapping runs.
            </p>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-soma-dim absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Mission ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-soma-panel border border-soma-border focus:border-soma-accent rounded text-soma-primary placeholder-soma-dim outline-none text-xs"
            />
          </div>
        </div>

        {/* Content list */}
        {isLoading ? (
          <div className="py-20 text-center text-soma-muted flex items-center justify-center space-x-2">
            <RefreshCw className="w-4 h-4 animate-spin text-soma-accent" />
            <span>FETCHING MISSION ARCHIVE RECORDS...</span>
          </div>
        ) : analyses.length === 0 ? (
          <div className="py-16 text-center text-soma-dim bg-soma-panel border border-soma-border rounded p-8">
            <Database className="w-8 h-8 mx-auto text-soma-dim mb-2" />
            <div className="font-bold text-soma-primary text-sm">No analysis records found</div>
            <p className="font-sans text-xs text-soma-muted mt-1">
              Start a new analysis to populate the mission archive.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.map((rec) => (
              <div
                key={rec._id}
                onClick={() => handleOpenAnalysis(rec._id)}
                className="bg-soma-panel border border-soma-border hover:border-soma-accent p-4 rounded transition-all cursor-pointer shadow-subtle group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-soma-primary group-hover:text-soma-accent transition-colors">
                      {rec.missionId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rec.status === 'COMPLETED'
                          ? 'bg-hazard-safe-bg text-hazard-safe border border-hazard-safe-border'
                          : rec.status === 'FAILED'
                          ? 'bg-hazard-unsafe-bg text-hazard-unsafe border border-hazard-unsafe-border'
                          : 'bg-hazard-caution-bg text-hazard-caution border border-hazard-caution-border'
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>

                  <div className="text-soma-muted text-xs truncate max-w-lg">
                    {rec.imageName}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-soma-dim pt-1">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span>•</span>
                    <span>BOULDERS: <strong className="text-soma-primary">{rec.totalDetections}</strong></span>
                    <span>•</span>
                    <span>GSD: <strong className="text-soma-primary">{rec.horizontalResolution ? `${rec.horizontalResolution} m/px` : 'N/A'}</strong></span>
                    <span>•</span>
                    <span>LATENCY: <strong className="text-soma-primary">{rec.processingTime ? `${rec.processingTime} ms` : 'N/A'}</strong></span>
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center space-x-3 shrink-0 self-end sm:self-center">
                  <button
                    onClick={(e) => handleDelete(rec._id, e)}
                    className="p-1.5 text-soma-dim hover:text-hazard-unsafe rounded hover:bg-soma-bg transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center space-x-1 px-3 py-1.5 bg-soma-surface border border-soma-border group-hover:border-soma-accent text-soma-primary rounded transition-colors text-xs font-semibold">
                    <span>EXPLORE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WorkstationLayout>
  );
};
