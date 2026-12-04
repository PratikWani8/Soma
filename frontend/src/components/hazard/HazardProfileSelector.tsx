import React, { useState } from 'react';
import { 
  Rocket, 
  Car, 
  Sliders, 
  RotateCw, 
  Check, 
  AlertCircle,
  HelpCircle,
  Scale
} from 'lucide-react';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { HazardConfiguration } from '../../types';

export const HazardProfileSelector: React.FC = () => {
  const { hazardConfig, updateHazardConfig, recalculateHazard, isLoading } = useAnalysisStore();
  const [activeProfile, setActiveProfile] = useState<'lander' | 'rover' | 'custom'>(hazardConfig.targetVehicle);

  const applyProfile = (profile: 'lander' | 'rover' | 'custom') => {
    setActiveProfile(profile);
    if (profile === 'lander') {
      updateHazardConfig({
        targetVehicle: 'lander',
        weights: { size: 0.50, density: 0.35, proximity: 0.15 },
        vehicleParams: {
          criticalBoulderDiameterM: 1.2,
          maxAcceptableDensityM2: 0.015,
          exclusionRadiusM: 15.0,
        },
        thresholds: { safeMaxScore: 29, cautionMaxScore: 59 },
      });
    } else if (profile === 'rover') {
      updateHazardConfig({
        targetVehicle: 'rover',
        weights: { size: 0.40, density: 0.45, proximity: 0.15 },
        vehicleParams: {
          criticalBoulderDiameterM: 0.45,
          maxAcceptableDensityM2: 0.030,
          exclusionRadiusM: 5.0,
        },
        thresholds: { safeMaxScore: 29, cautionMaxScore: 59 },
      });
    } else {
      updateHazardConfig({ targetVehicle: 'custom' });
    }
  };

  const handleWeightChange = (key: 'size' | 'density' | 'proximity', val: number) => {
    const currentWeights = { ...hazardConfig.weights, [key]: val };
    // Normalize weights to sum to 1.0
    const sum = currentWeights.size + currentWeights.density + currentWeights.proximity;
    if (sum > 0) {
      updateHazardConfig({
        weights: {
          size: parseFloat((currentWeights.size / sum).toFixed(2)),
          density: parseFloat((currentWeights.density / sum).toFixed(2)),
          proximity: parseFloat((currentWeights.proximity / sum).toFixed(2)),
        },
      });
    }
  };

  return (
    <div className="bg-soma-panel border border-soma-border p-4 rounded text-xs font-mono select-none space-y-4">
      {/* Profile Mode Switcher */}
      <div>
        <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-2">VEHICLE HAZARD PROFILE</div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => applyProfile('lander')}
            className={`flex items-center justify-center space-x-1.5 py-2 px-3 rounded border transition-all ${
              activeProfile === 'lander'
                ? 'bg-soma-surface border-soma-accent text-soma-accent font-bold'
                : 'border-soma-border text-soma-muted hover:text-soma-primary hover:bg-soma-bg'
            }`}
          >
            <Rocket className="w-4 h-4" />
            <span>LANDER</span>
          </button>

          <button
            onClick={() => applyProfile('rover')}
            className={`flex items-center justify-center space-x-1.5 py-2 px-3 rounded border transition-all ${
              activeProfile === 'rover'
                ? 'bg-soma-surface border-soma-accent text-soma-accent font-bold'
                : 'border-soma-border text-soma-muted hover:text-soma-primary hover:bg-soma-bg'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>ROVER</span>
          </button>

          <button
            onClick={() => applyProfile('custom')}
            className={`flex items-center justify-center space-x-1.5 py-2 px-3 rounded border transition-all ${
              activeProfile === 'custom'
                ? 'bg-soma-surface border-soma-accent text-soma-accent font-bold'
                : 'border-soma-border text-soma-muted hover:text-soma-primary hover:bg-soma-bg'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>CUSTOM</span>
          </button>
        </div>
      </div>

      {/* Profile Parameters */}
      <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60 space-y-3">
        <div className="flex items-center justify-between text-[11px] text-soma-dim border-b border-soma-border/60 pb-1.5">
          <span>OPERATIONAL CONSTRAINTS</span>
          <span className="text-soma-accent uppercase">{activeProfile} MODE</span>
        </div>

        {/* Critical Size */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-soma-muted">
              {activeProfile === 'rover' ? 'MAX TRAVERSABLE HEIGHT:' : 'CRITICAL BOULDER SIZE:'}
            </span>
            <span className="text-soma-primary font-bold">
              {hazardConfig.vehicleParams.criticalBoulderDiameterM} m
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="3.0"
            step="0.05"
            value={hazardConfig.vehicleParams.criticalBoulderDiameterM}
            onChange={(e) =>
              updateHazardConfig({
                vehicleParams: {
                  ...hazardConfig.vehicleParams,
                  criticalBoulderDiameterM: parseFloat(e.target.value),
                },
              })
            }
            className="w-full accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
          />
        </div>

        {/* Boulder Density Threshold */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-soma-muted">MAX ACCEPTABLE DENSITY:</span>
            <span className="text-soma-primary font-bold">
              {hazardConfig.vehicleParams.maxAcceptableDensityM2} boulders/m²
            </span>
          </div>
          <input
            type="range"
            min="0.005"
            max="0.060"
            step="0.005"
            value={hazardConfig.vehicleParams.maxAcceptableDensityM2}
            onChange={(e) =>
              updateHazardConfig({
                vehicleParams: {
                  ...hazardConfig.vehicleParams,
                  maxAcceptableDensityM2: parseFloat(e.target.value),
                },
              })
            }
            className="w-full accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
          />
        </div>

        {/* Exclusion / Clearance Radius */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-soma-muted">SAFETY CLEARANCE RADIUS:</span>
            <span className="text-soma-primary font-bold">
              {hazardConfig.vehicleParams.exclusionRadiusM} m
            </span>
          </div>
          <input
            type="range"
            min="2.0"
            max="30.0"
            step="1.0"
            value={hazardConfig.vehicleParams.exclusionRadiusM}
            onChange={(e) =>
              updateHazardConfig({
                vehicleParams: {
                  ...hazardConfig.vehicleParams,
                  exclusionRadiusM: parseFloat(e.target.value),
                },
              })
            }
            className="w-full accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
          />
        </div>
      </div>

      {/* Hazard Formula Risk Weights (Configurable in Custom mode or fine-tunable) */}
      <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60 space-y-2.5">
        <div className="flex items-center space-x-1.5 text-soma-dim text-[11px] border-b border-soma-border/60 pb-1.5">
          <Scale className="w-3.5 h-3.5 text-soma-accent" />
          <span>HAZARD SCORING WEIGHTS (SUM = 1.0)</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
          <div className="bg-soma-panel p-1.5 rounded border border-soma-border">
            <div className="text-soma-dim">SIZE WEIGHT</div>
            <div className="text-sm font-bold text-soma-accent">
              {(hazardConfig.weights.size * 100).toFixed(0)}%
            </div>
          </div>
          <div className="bg-soma-panel p-1.5 rounded border border-soma-border">
            <div className="text-soma-dim">DENSITY WEIGHT</div>
            <div className="text-sm font-bold text-soma-accent">
              {(hazardConfig.weights.density * 100).toFixed(0)}%
            </div>
          </div>
          <div className="bg-soma-panel p-1.5 rounded border border-soma-border">
            <div className="text-soma-dim">PROXIMITY</div>
            <div className="text-sm font-bold text-soma-accent">
              {(hazardConfig.weights.proximity * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      </div>

      {/* Classification Cutoff Thresholds (SAFE vs CAUTION vs UNSAFE) */}
      <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60 space-y-2">
        <div className="text-[10px] text-soma-dim uppercase tracking-wider">SCORE THRESHOLD BOUNDS</div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-hazard-safe font-semibold">SAFE CUTOFF (0 to {hazardConfig.thresholds.safeMaxScore})</span>
          <span className="text-hazard-caution font-semibold">CAUTION ({hazardConfig.thresholds.safeMaxScore + 1} to {hazardConfig.thresholds.cautionMaxScore})</span>
          <span className="text-hazard-unsafe font-semibold">UNSAFE ({hazardConfig.thresholds.cautionMaxScore + 1}+)</span>
        </div>
      </div>

      {/* Recalculate Button */}
      <button
        onClick={recalculateHazard}
        disabled={isLoading}
        className="w-full py-2.5 px-4 bg-soma-accent hover:bg-soma-accent-hover text-soma-bg font-bold rounded flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-panel disabled:opacity-50"
      >
        <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        <span>RECALCULATE HAZARD MAP</span>
      </button>
    </div>
  );
};
