import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Radar, 
  Layers, 
  UploadCloud, 
  BarChart3, 
  History, 
  Cpu, 
  AlertTriangle, 
  ExternalLink 
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { to: '/workstation', label: 'Workstation', icon: Radar },
    { to: '/new-analysis', label: 'New Analysis', icon: UploadCloud },
    { to: '/hazard-maps', label: 'Hazard Maps', icon: Layers },
    { to: '/detections', label: 'Detections', icon: AlertTriangle },
    { to: '/model-performance', label: 'Model Metrics', icon: Cpu },
    { to: '/history', label: 'Mission History', icon: History },
  ];

  return (
    <header className="h-14 bg-soma-secondary border-b border-soma-border flex items-center justify-between px-4 select-none z-50">
      {/* Brand & Mission Header */}
      <div className="flex items-center space-x-4">
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 rounded bg-soma-panel border border-soma-border flex items-center justify-center text-soma-accent group-hover:border-soma-accent transition-colors">
            <Radar className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold tracking-widest text-soma-primary text-sm font-mono">soma</span>
              <span className="text-[10px] font-mono px-1 py-0.2 bg-soma-panel text-soma-accent border border-soma-border rounded">v1.0</span>
            </div>
            <p className="text-[10px] text-soma-muted uppercase tracking-wider font-mono">LUNAR BOULDER HAZARD MAPPER</p>
          </div>
        </Link>

        {/* Vertical divider */}
        <div className="h-6 w-px bg-soma-border hidden md:block" />

        {/* Navigation links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded text-xs font-mono transition-all ${
                  isActive
                    ? 'bg-soma-panel text-soma-accent border border-soma-border'
                    : 'text-soma-muted hover:text-soma-primary hover:bg-soma-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Telemetry status & Mission UTC Time */}
      <div className="flex items-center space-x-4">
        {/* Status indicator */}
        <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 bg-soma-panel border border-soma-border rounded text-[11px] font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hazard-safe opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-hazard-safe"></span>
          </span>
          <span className="text-soma-muted">SYSTEM:</span>
          <span className="text-hazard-safe font-semibold">ONLINE</span>
        </div>

        {/* UTC Time */}
        <div className="text-right font-mono text-[11px] text-soma-muted bg-soma-bg px-2.5 py-1 border border-soma-border rounded">
          <span className="text-soma-dim mr-1">UTC:</span>
          <span className="text-soma-primary">{utcTime || 'SYNCHRONIZING...'}</span>
        </div>
      </div>
    </header>
  );
};
