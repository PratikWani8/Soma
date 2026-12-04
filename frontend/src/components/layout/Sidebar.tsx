import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Compass, 
  UploadCloud, 
  Eye, 
  ListFilter, 
  Grid, 
  Activity, 
  Clock, 
  Settings2,
  Database,
  Radio
} from 'lucide-react';
import { useAnalysisStore } from '../../store/useAnalysisStore';

export const Sidebar: React.FC = () => {
  const { currentAnalysis, detections } = useAnalysisStore();

  const menuItems = [
    { to: '/workstation', label: 'Terrain Explorer', icon: Eye, count: detections.length || undefined },
    { to: '/new-analysis', label: 'New Analysis', icon: UploadCloud },
    { to: '/detections', label: 'Detection Results', icon: ListFilter, count: detections.length || undefined },
    { to: '/hazard-maps', label: 'Hazard Maps', icon: Grid },
    { to: '/model-performance', label: 'Model Performance', icon: Activity },
    { to: '/history', label: 'Analysis History', icon: Clock },
  ];

  return (
    <aside className="w-56 bg-soma-secondary border-r border-soma-border flex flex-col justify-between select-none shrink-0 text-xs">
      {/* Top section: Mission context */}
      <div>
        <div className="p-3 border-b border-soma-border bg-soma-panel/50">
          <div className="text-[10px] text-soma-dim font-mono uppercase tracking-wider mb-1">ACTIVE MISSION</div>
          <div className="font-mono text-sm font-semibold text-soma-primary truncate">
            {currentAnalysis?.missionId || 'ARTEMIS-LROC-NAC'}
          </div>
          <div className="text-[11px] text-soma-muted font-mono truncate mt-0.5">
            {currentAnalysis ? currentAnalysis.imageName : 'Awaiting image selection'}
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded font-mono transition-colors ${
                    isActive
                      ? 'bg-soma-panel text-soma-accent font-medium border border-soma-border'
                      : 'text-soma-muted hover:text-soma-primary hover:bg-soma-surface'
                  }`
                }
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className="w-4 h-4 text-soma-accent" />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-soma-bg border border-soma-border text-soma-muted rounded font-mono">
                    {item.count}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom section: Mission Control Hardware Telemetry */}
      <div className="p-3 border-t border-soma-border bg-soma-panel/40 space-y-2 text-[11px] font-mono">
        <div className="text-[10px] text-soma-dim uppercase tracking-wider">TELEMETRY</div>
        
        <div className="flex items-center justify-between">
          <span className="flex items-center space-x-1.5 text-soma-muted">
            <Radio className="w-3 h-3 text-hazard-safe" />
            <span>AI ENGINE</span>
          </span>
          <span className="text-hazard-safe font-semibold">YOLO11</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="flex items-center space-x-1.5 text-soma-muted">
            <Database className="w-3 h-3 text-soma-accent" />
            <span>DATABASE</span>
          </span>
          <span className="text-soma-primary">CONNECTED</span>
        </div>

        {currentAnalysis && (
          <div className="pt-2 border-t border-soma-border/60 text-[10px] text-soma-dim space-y-0.5">
            <div>STATUS: <span className="text-soma-accent">{currentAnalysis.status}</span></div>
            <div>RES: <span className="text-soma-primary">{currentAnalysis.horizontalResolution ? `${currentAnalysis.horizontalResolution} m/px` : 'UNAVAILABLE'}</span></div>
          </div>
        )}
      </div>
    </aside>
  );
};
