import React from 'react';
import { 
  Eye, 
  EyeOff, 
  Grid, 
  Sliders, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  ShieldAlert,
  Tag
} from 'lucide-react';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { api } from '../../services/api';

export const ViewerToolbar: React.FC = () => {
  const { currentAnalysis, viewerSettings, updateViewerSettings, resetViewer } = useAnalysisStore();

  return (
    <div className="h-12 bg-soma-secondary border-b border-soma-border px-4 flex items-center justify-between text-xs font-mono select-none overflow-x-auto gap-4">
      {/* Left controls: Overlay toggles */}
      <div className="flex items-center space-x-2 shrink-0">
        {/* Toggle Bounding Boxes */}
        <button
          onClick={() => updateViewerSettings({ showBoundingBoxes: !viewerSettings.showBoundingBoxes })}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded border transition-colors ${
            viewerSettings.showBoundingBoxes
              ? 'bg-soma-panel border-soma-accent text-soma-accent'
              : 'border-soma-border text-soma-muted hover:text-soma-primary'
          }`}
          title="Toggle boulder bounding box overlays"
        >
          {viewerSettings.showBoundingBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>BOUNDING BOXES</span>
        </button>

        {/* Toggle Labels */}
        <button
          onClick={() => updateViewerSettings({ showLabels: !viewerSettings.showLabels })}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded border transition-colors ${
            viewerSettings.showLabels
              ? 'bg-soma-panel border-soma-accent text-soma-accent'
              : 'border-soma-border text-soma-muted hover:text-soma-primary'
          }`}
          title="Toggle detection IDs and labels"
        >
          <Tag className="w-3.5 h-3.5" />
          <span>LABELS</span>
        </button>

        {/* Toggle Hazard Grid */}
        <button
          onClick={() => updateViewerSettings({ showHazardGrid: !viewerSettings.showHazardGrid })}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded border transition-colors ${
            viewerSettings.showHazardGrid
              ? 'bg-soma-panel border-soma-accent text-soma-accent'
              : 'border-soma-border text-soma-muted hover:text-soma-primary'
          }`}
          title="Toggle terrain hazard classification grid"
        >
          <Grid className="w-3.5 h-3.5" />
          <span>HAZARD GRID</span>
        </button>

        {/* Hazard grid opacity slider */}
        {viewerSettings.showHazardGrid && (
          <div className="flex items-center space-x-1.5 px-2 py-1 bg-soma-panel border border-soma-border rounded text-[11px]">
            <span className="text-soma-dim">OPACITY:</span>
            <input
              type="range"
              min="0.1"
              max="0.8"
              step="0.05"
              value={viewerSettings.hazardOpacity}
              onChange={(e) => updateViewerSettings({ hazardOpacity: parseFloat(e.target.value) })}
              className="w-16 accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
            />
            <span className="text-soma-primary w-6 text-right">
              {Math.round(viewerSettings.hazardOpacity * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* Middle controls: Confidence filter & Hazard Category filter */}
      <div className="flex items-center space-x-3 shrink-0">
        {/* Confidence Filter Slider */}
        <div className="flex items-center space-x-2 px-2.5 py-1 bg-soma-panel border border-soma-border rounded text-[11px]">
          <span className="text-soma-dim">MIN CONF:</span>
          <input
            type="range"
            min="0.10"
            max="0.95"
            step="0.05"
            value={viewerSettings.minConfidenceFilter}
            onChange={(e) => updateViewerSettings({ minConfidenceFilter: parseFloat(e.target.value) })}
            className="w-20 accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
          />
          <span className="text-soma-accent font-semibold w-8 text-right">
            {Math.round(viewerSettings.minConfidenceFilter * 100)}%
          </span>
        </div>

        {/* Hazard Class Filter */}
        <div className="flex items-center space-x-1">
          {(['ALL', 'SAFE', 'CAUTION', 'UNSAFE'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => updateViewerSettings({ hazardFilter: cat })}
              className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors border ${
                viewerSettings.hazardFilter === cat
                  ? cat === 'SAFE'
                    ? 'bg-hazard-safe text-soma-bg border-hazard-safe'
                    : cat === 'CAUTION'
                    ? 'bg-hazard-caution text-soma-bg border-hazard-caution'
                    : cat === 'UNSAFE'
                    ? 'bg-hazard-unsafe text-soma-bg border-hazard-unsafe'
                    : 'bg-soma-panel text-soma-accent border-soma-accent'
                  : 'border-soma-border text-soma-muted hover:text-soma-primary bg-soma-bg'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Right controls: Export buttons */}
      <div className="flex items-center space-x-2 shrink-0">
        {currentAnalysis && (
          <>
            <a
              href={api.getExportCsvUrl(currentAnalysis._id)}
              download
              className="flex items-center space-x-1 px-2.5 py-1 bg-soma-panel border border-soma-border hover:border-soma-accent rounded text-[11px] text-soma-muted hover:text-soma-primary transition-colors"
              title="Download Boulder Detections CSV"
            >
              <Download className="w-3 h-3 text-soma-accent" />
              <span>CSV</span>
            </a>
            <a
              href={api.getExportJsonUrl(currentAnalysis._id)}
              download
              className="flex items-center space-x-1 px-2.5 py-1 bg-soma-panel border border-soma-border hover:border-soma-accent rounded text-[11px] text-soma-muted hover:text-soma-primary transition-colors"
              title="Download Full Analysis JSON"
            >
              <Download className="w-3 h-3 text-soma-accent" />
              <span>JSON</span>
            </a>
          </>
        )}
      </div>
    </div>
  );
};
