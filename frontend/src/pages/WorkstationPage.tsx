import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, AlertCircle, RefreshCw } from 'lucide-react';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { TerrainViewer } from '../components/viewer/TerrainViewer';
import { ViewerToolbar } from '../components/viewer/ViewerToolbar';
import { BoulderDetailsPanel } from '../components/viewer/BoulderDetailsPanel';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { api } from '../services/api';

export const WorkstationPage: React.FC = () => {
  const { currentAnalysis, loadAnalysis, isLoading } = useAnalysisStore();
  const [initialLoading, setInitialLoading] = useState(false);

  // If no analysis is loaded in store, fetch the most recent analysis from DB
  useEffect(() => {
    if (!currentAnalysis) {
      setInitialLoading(true);
      api.listAnalyses({ limit: 1 })
        .then((data) => {
          if (data.analyses && data.analyses.length > 0) {
            loadAnalysis(data.analyses[0]._id);
          }
        })
        .catch((err) => {
          console.warn('[Workstation] No previous analyses found:', err.message);
        })
        .finally(() => setInitialLoading(false));
    }
  }, [currentAnalysis, loadAnalysis]);

  return (
    <WorkstationLayout rightPanel={<BoulderDetailsPanel />}>
      <div className="flex flex-col h-full w-full overflow-hidden bg-soma-bg">
        {currentAnalysis ? (
          <>
            <ViewerToolbar />
            <div className="flex-1 relative overflow-hidden">
              <TerrainViewer imageUrl={api.getImageUrl(currentAnalysis._id)} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none font-mono">
            {initialLoading ? (
              <div className="flex items-center space-x-2 text-soma-muted text-xs">
                <RefreshCw className="w-4 h-4 animate-spin text-soma-accent" />
                <span>CONNECTING TO LUNAR MISSION REPOSITORY...</span>
              </div>
            ) : (
              <div className="max-w-md bg-soma-panel border border-soma-border p-8 rounded shadow-panel space-y-4">
                <div className="w-12 h-12 rounded bg-soma-bg border border-soma-border flex items-center justify-center mx-auto text-soma-accent">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-soma-primary uppercase tracking-wider">
                    NO ACTIVE LUNAR ANALYSIS LOADED
                  </h3>
                  <p className="text-xs text-soma-muted mt-2 font-sans">
                    Upload a high-resolution lunar orbital image (PNG, JPG, TIFF) to begin automated boulder detection and terrain hazard mapping.
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to="/new-analysis"
                    className="w-full sm:w-auto px-4 py-2 bg-soma-accent hover:bg-soma-accent-hover text-soma-bg font-bold rounded text-xs transition-colors"
                  >
                    START NEW ANALYSIS
                  </Link>
                  <Link
                    to="/history"
                    className="w-full sm:w-auto px-4 py-2 bg-soma-bg border border-soma-border hover:border-soma-accent text-soma-muted hover:text-soma-primary rounded text-xs transition-colors"
                  >
                    MISSION HISTORY
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </WorkstationLayout>
  );
};
