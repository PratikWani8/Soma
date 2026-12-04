import React from 'react';
import { 
  Target, 
  Ruler, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ShieldAlert, 
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';
import { useAnalysisStore } from '../../store/useAnalysisStore';

export const BoulderDetailsPanel: React.FC = () => {
  const { currentAnalysis, selectedDetection, setSelectedDetection, hazardMap } = useAnalysisStore();

  return (
    <aside className="w-80 bg-soma-secondary border-l border-soma-border flex flex-col justify-between select-none overflow-y-auto text-xs shrink-0 font-mono">
      {/* Top Header */}
      <div className="p-3 border-b border-soma-border bg-soma-panel/50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Target className="w-4 h-4 text-soma-accent" />
          <span className="font-semibold text-soma-primary tracking-wider uppercase text-[11px]">
            {selectedDetection ? 'BOULDER TELEMETRY' : 'TERRAIN SUMMARY'}
          </span>
        </div>
        {selectedDetection && (
          <button
            onClick={() => setSelectedDetection(null)}
            className="text-[10px] text-soma-muted hover:text-soma-primary underline cursor-pointer"
          >
            [CLEAR]
          </button>
        )}
      </div>

      <div className="p-3 space-y-4 flex-1">
        {selectedDetection ? (
          /* Detailed Boulder Inspector */
          <div className="space-y-4">
            {/* Header info */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-soma-primary">{selectedDetection.detectionId}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    selectedDetection.hazardCategory === 'SAFE'
                      ? 'bg-hazard-safe-bg text-hazard-safe border border-hazard-safe-border'
                      : selectedDetection.hazardCategory === 'CAUTION'
                      ? 'bg-hazard-caution-bg text-hazard-caution border border-hazard-caution-border'
                      : 'bg-hazard-unsafe-bg text-hazard-unsafe border border-hazard-unsafe-border'
                  }`}
                >
                  {selectedDetection.hazardCategory} HAZARD
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-soma-muted">NEURAL CONFIDENCE:</span>
                <span className="text-soma-accent font-bold">
                  {(selectedDetection.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Physical Dimensions */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2">
              <div className="flex items-center space-x-1.5 text-soma-muted text-[11px] border-b border-soma-border/60 pb-1.5">
                <Ruler className="w-3.5 h-3.5 text-soma-accent" />
                <span className="font-semibold uppercase tracking-wider">DIMENSIONS & SCALE</span>
              </div>

              {selectedDetection.equivalentDiameter !== null ? (
                <>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="text-soma-muted text-[11px]">EQUIVALENT DIAMETER:</span>
                    <span className="text-sm font-bold text-soma-primary">
                      {selectedDetection.equivalentDiameter.toFixed(2)} m
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div className="bg-soma-bg/60 p-1.5 rounded border border-soma-border/40">
                      <div className="text-soma-dim text-[10px]">PHYSICAL WIDTH</div>
                      <div className="text-soma-primary font-medium">{selectedDetection.physicalWidth?.toFixed(2)} m</div>
                    </div>
                    <div className="bg-soma-bg/60 p-1.5 rounded border border-soma-border/40">
                      <div className="text-soma-dim text-[10px]">PHYSICAL HEIGHT</div>
                      <div className="text-soma-primary font-medium">{selectedDetection.physicalHeight?.toFixed(2)} m</div>
                    </div>
                  </div>

                  <div className="text-[9px] text-soma-dim italic leading-tight pt-1">
                    * Derived from bounding box footprint √(W × H) at calibrated GSD. Not a stereoscopic 3D profile.
                  </div>
                </>
              ) : (
                <div className="py-2 text-soma-muted text-[11px] leading-relaxed">
                  <div className="text-hazard-caution flex items-center space-x-1 font-semibold mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>UNRESOLVED PHYSICAL SCALE</span>
                  </div>
                  Ground sampling distance metadata was not provided for this image. Real-world meters unavailable.
                </div>
              )}

              {/* Pixel Dimensions */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] border-t border-soma-border/60">
                <div>
                  <span className="text-soma-dim">PIXEL WIDTH: </span>
                  <span className="text-soma-primary">{selectedDetection.widthPixels} px</span>
                </div>
                <div>
                  <span className="text-soma-dim">PIXEL HEIGHT: </span>
                  <span className="text-soma-primary">{selectedDetection.heightPixels} px</span>
                </div>
              </div>
            </div>

            {/* Spatial Coordinates */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-1.5 text-[11px]">
              <div className="flex items-center space-x-1.5 text-soma-muted border-b border-soma-border/60 pb-1.5">
                <Target className="w-3.5 h-3.5 text-soma-accent" />
                <span className="font-semibold uppercase tracking-wider">IMAGE COORDINATES</span>
              </div>
              <div className="flex justify-between">
                <span className="text-soma-dim">CENTER (X, Y):</span>
                <span className="text-soma-primary font-medium">
                  {selectedDetection.center.x}, {selectedDetection.center.y}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-soma-dim">BBOX X-SPAN:</span>
                <span className="text-soma-primary">
                  {selectedDetection.bbox.xMin} → {selectedDetection.bbox.xMax}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-soma-dim">BBOX Y-SPAN:</span>
                <span className="text-soma-primary">
                  {selectedDetection.bbox.yMin} → {selectedDetection.bbox.yMax}
                </span>
              </div>
            </div>

            {/* Hazard Assessment */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2 text-[11px]">
              <div className="flex items-center space-x-1.5 text-soma-muted border-b border-soma-border/60 pb-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-soma-accent" />
                <span className="font-semibold uppercase tracking-wider">LOCAL HAZARD PROFILE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-soma-dim">TERRAIN CELL CLASSIFICATION:</span>
                <span className="font-semibold text-soma-primary">
                  {selectedDetection.localTerrainClassification || 'SAFE'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-soma-dim">CELL HAZARD SCORE:</span>
                <span className="font-semibold text-soma-accent">
                  {selectedDetection.hazardContribution || 0} / 100
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Overall Terrain Statistics Summary */
          <div className="space-y-4">
            <div className="bg-soma-panel border border-soma-border p-3 rounded">
              <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-2">OVERALL TERRAIN CLASSIFICATION</div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-hazard-safe font-semibold">SAFE TERRAIN:</span>
                    <span className="text-soma-primary font-bold">{currentAnalysis?.summaryStats?.safePercentage ?? 100}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-soma-bg rounded overflow-hidden">
                    <div 
                      className="h-full bg-hazard-safe" 
                      style={{ width: `${currentAnalysis?.summaryStats?.safePercentage ?? 100}%` }} 
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-hazard-caution font-semibold">CAUTION ZONE:</span>
                    <span className="text-soma-primary font-bold">{currentAnalysis?.summaryStats?.cautionPercentage ?? 0}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-soma-bg rounded overflow-hidden">
                    <div 
                      className="h-full bg-hazard-caution" 
                      style={{ width: `${currentAnalysis?.summaryStats?.cautionPercentage ?? 0}%` }} 
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-hazard-unsafe font-semibold">UNSAFE REGION:</span>
                    <span className="text-soma-primary font-bold">{currentAnalysis?.summaryStats?.unsafePercentage ?? 0}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-soma-bg rounded overflow-hidden">
                    <div 
                      className="h-full bg-hazard-unsafe" 
                      style={{ width: `${currentAnalysis?.summaryStats?.unsafePercentage ?? 0}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2 text-[11px]">
              <div className="text-[10px] text-soma-dim uppercase tracking-wider border-b border-soma-border/60 pb-1">
                BOULDER MORPHOMETRICS
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">DETECTED BOULDERS:</span>
                <span className="text-soma-primary font-bold">{currentAnalysis?.totalDetections || 0}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-soma-muted">MEAN CONFIDENCE:</span>
                <span className="text-soma-accent font-bold">
                  {currentAnalysis?.summaryStats?.averageConfidence 
                    ? `${(currentAnalysis.summaryStats.averageConfidence * 100).toFixed(1)}%` 
                    : 'N/A'}
                </span>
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
                <span className="text-soma-muted">AVG BOULDER DIAMETER:</span>
                <span className="text-soma-primary font-bold">
                  {currentAnalysis?.summaryStats?.avgDiameterMeters 
                    ? `${currentAnalysis.summaryStats.avgDiameterMeters.toFixed(2)} m` 
                    : 'Uncalibrated (px)'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-soma-panel/30 border border-soma-border/60 rounded text-[11px] text-soma-muted leading-relaxed">
              <div className="flex items-center space-x-1.5 text-soma-accent mb-1 font-semibold">
                <Info className="w-3.5 h-3.5" />
                <span>INTERACTIVE SELECTION</span>
              </div>
              Click on any boulder in the terrain viewer or in the detections table to inspect its physical dimensions, pixel bounds, and landing risk contribution.
            </div>
          </div>
        )}
      </div>

      {/* Engineering Assessment Disclaimer (Mandatory per Section 4.F) */}
      <div className="p-3 border-t border-soma-border bg-soma-panel/80 text-[10px] text-soma-dim leading-snug">
        <span className="text-hazard-caution font-semibold">ENGINEERING NOTICE: </span>
        Terrain hazard outputs are preliminary automated assessments for mission planning and rover navigation, not certified landing clearance.
      </div>
    </aside>
  );
};
