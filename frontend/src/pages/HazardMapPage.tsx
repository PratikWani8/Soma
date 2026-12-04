import React from 'react';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { TerrainViewer } from '../components/viewer/TerrainViewer';
import { ViewerToolbar } from '../components/viewer/ViewerToolbar';
import { HazardProfileSelector } from '../components/hazard/HazardProfileSelector';
import { TerrainAnalyticsCharts } from '../components/charts/TerrainAnalyticsCharts';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { api } from '../services/api';
import { Grid, ShieldAlert, AlertTriangle, Layers } from 'lucide-react';

export const HazardMapPage: React.FC = () => {
  const { currentAnalysis, hazardMap, detections } = useAnalysisStore();

  return (
    <WorkstationLayout rightPanel={
      <aside className="w-80 bg-soma-secondary border-l border-soma-border flex flex-col justify-between overflow-y-auto p-3 text-xs font-mono shrink-0">
        <HazardProfileSelector />
      </aside>
    }>
      <div className="flex flex-col h-full w-full overflow-hidden bg-soma-bg font-mono">
        <ViewerToolbar />

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Main Visualizer Area */}
          <div className="flex-1 relative overflow-hidden h-3/5 lg:h-full">
            {currentAnalysis ? (
              <TerrainViewer imageUrl={api.getImageUrl(currentAnalysis._id)} />
            ) : (
              <div className="h-full flex items-center justify-center text-soma-dim text-xs">
                No active hazard map loaded.
              </div>
            )}
          </div>

          {/* Lower/Side Telemetry Dashboard */}
          <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-soma-border bg-soma-secondary/90 p-4 overflow-y-auto space-y-4 shrink-0">
            {/* Quick Metrics Bar */}
            <div className="text-[11px] text-soma-dim uppercase tracking-wider border-b border-soma-border/60 pb-1 flex items-center justify-between">
              <span>TERRAIN CLASSIFICATION</span>
              <span className="text-soma-accent">{hazardMap?.gridSize?.rows || 20}×{hazardMap?.gridSize?.cols || 20} GRID</span>
            </div>

            {/* Percentage Badges */}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="bg-soma-panel p-2.5 rounded border border-hazard-safe-border">
                <div className="text-hazard-safe font-bold text-sm">
                  {hazardMap?.safePercentage ?? currentAnalysis?.summaryStats?.safePercentage ?? 100}%
                </div>
                <div className="text-soma-dim text-[10px] mt-0.5">SAFE ZONE</div>
              </div>

              <div className="bg-soma-panel p-2.5 rounded border border-hazard-caution-border">
                <div className="text-hazard-caution font-bold text-sm">
                  {hazardMap?.cautionPercentage ?? currentAnalysis?.summaryStats?.cautionPercentage ?? 0}%
                </div>
                <div className="text-soma-dim text-[10px] mt-0.5">CAUTION ZONE</div>
              </div>

              <div className="bg-soma-panel p-2.5 rounded border border-hazard-unsafe-border">
                <div className="text-hazard-unsafe font-bold text-sm">
                  {hazardMap?.unsafePercentage ?? currentAnalysis?.summaryStats?.unsafePercentage ?? 0}%
                </div>
                <div className="text-soma-dim text-[10px] mt-0.5">UNSAFE ZONE</div>
              </div>
            </div>

            {/* Morphometrics Breakdown */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2 text-[11px]">
              <div className="text-soma-dim text-[10px] uppercase tracking-wider border-b border-soma-border/60 pb-1">
                REGOLITH OBSTACLE METRICS
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">IDENTIFIED BOULDERS:</span>
                <span className="text-soma-primary font-bold">{detections.length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">MAX BOULDER DIAMETER:</span>
                <span className="text-soma-primary font-bold">
                  {currentAnalysis?.summaryStats?.maxDiameterMeters
                    ? `${currentAnalysis.summaryStats.maxDiameterMeters.toFixed(2)} m`
                    : 'Uncalibrated (px)'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">MEAN BOULDER DIAMETER:</span>
                <span className="text-soma-primary font-bold">
                  {currentAnalysis?.summaryStats?.avgDiameterMeters
                    ? `${currentAnalysis.summaryStats.avgDiameterMeters.toFixed(2)} m`
                    : 'Uncalibrated (px)'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">GROUND SAMPLING DISTANCE:</span>
                <span className="text-soma-accent font-bold">
                  {currentAnalysis?.horizontalResolution
                    ? `${currentAnalysis.horizontalResolution} m/px`
                    : 'UNAVAILABLE'}
                </span>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="p-2.5 bg-soma-panel/50 border border-soma-border rounded text-[10px] text-soma-dim leading-relaxed">
              <span className="text-hazard-caution font-semibold">PRELIMINARY ENGINEERING ASSESSMENT: </span>
              Safety classifications reflect threshold clearance algorithms and are not certified human-rated touchdown guarantees.
            </div>
          </div>
        </div>
      </div>
    </WorkstationLayout>
  );
};
