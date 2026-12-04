import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { AlertCircle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';

interface WorkstationLayoutProps {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}

export const WorkstationLayout: React.FC<WorkstationLayoutProps> = ({ children, rightPanel }) => {
  const { currentAnalysis } = useAnalysisStore();

  return (
    <div className="h-screen w-screen flex flex-col bg-soma-bg text-soma-primary overflow-hidden font-sans">
      <Navbar />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        {/* Central Workspace */}
        <main className="flex-1 flex flex-col overflow-hidden bg-soma-bg relative">
          {/* Subheader Mission Status Bar */}
          <div className="h-9 bg-soma-secondary/70 border-b border-soma-border px-4 flex items-center justify-between text-xs font-mono shrink-0 select-none">
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-soma-dim">MISSION: </span>
                <span className="text-soma-primary font-semibold">
                  {currentAnalysis?.missionId || 'ARTEMIS-LROC-NAC'}
                </span>
              </div>
              <div className="hidden sm:block">
                <span className="text-soma-dim">TARGET: </span>
                <span className="text-soma-muted truncate max-w-xs inline-block align-bottom">
                  {currentAnalysis?.imageName || 'NO IMAGE LOADED'}
                </span>
              </div>
              <div className="hidden md:block">
                <span className="text-soma-dim">RESOLUTION: </span>
                <span className="text-soma-accent">
                  {currentAnalysis?.horizontalResolution
                    ? `${currentAnalysis.horizontalResolution} m/px`
                    : 'UNAVAILABLE'}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {currentAnalysis && (
                <div className="flex items-center space-x-1.5">
                  <span className="text-soma-dim">STATUS:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      currentAnalysis.status === 'COMPLETED'
                        ? 'bg-hazard-safe-bg text-hazard-safe border border-hazard-safe-border'
                        : currentAnalysis.status === 'FAILED'
                        ? 'bg-hazard-unsafe-bg text-hazard-unsafe border border-hazard-unsafe-border'
                        : 'bg-hazard-caution-bg text-hazard-caution border border-hazard-caution-border animate-pulse'
                    }`}
                  >
                    {currentAnalysis.status}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative">
            {children}
          </div>
        </main>

        {/* Optional Right Information Panel */}
        {rightPanel}
      </div>
    </div>
  );
};
