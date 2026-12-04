import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Radar, 
  ArrowRight, 
  Layers, 
  Ruler, 
  ShieldAlert, 
  Cpu, 
  CheckCircle2, 
  ExternalLink,
  Compass,
  Database
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-soma-bg text-soma-primary flex flex-col font-sans selection:bg-soma-selection selection:text-soma-bg">
      <Navbar />

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-28 max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Subtle mission badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded bg-soma-secondary border border-soma-border text-xs font-mono text-soma-accent mb-6 shadow-subtle">
          <span className="w-2 h-2 rounded-full bg-hazard-safe animate-pulse" />
          <span>LUNAR RECONNAISSANCE ORBITER SCIENTIFIC PIPELINE</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight mb-6">
          Mapping Lunar Terrain. <br />
          <span className="text-soma-accent">Identifying Landing Risks.</span>
        </h1>

        <p className="text-base md:text-lg text-soma-muted max-w-2xl font-normal leading-relaxed mb-10">
          An intelligent computer vision platform for automated lunar boulder detection, 
          terrain morphometry, and landing-site hazard assessment for Artemis landers and rovers.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 font-mono text-xs">
          <Link
            to="/workstation"
            className="w-full sm:w-auto px-6 py-3 bg-soma-accent hover:bg-soma-accent-hover text-soma-bg font-bold rounded flex items-center justify-center space-x-2 shadow-panel transition-all"
          >
            <span>LAUNCH WORKSTATION</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/new-analysis"
            className="w-full sm:w-auto px-6 py-3 bg-soma-panel hover:bg-soma-surface border border-soma-border hover:border-soma-accent text-soma-primary rounded flex items-center justify-center space-x-2 transition-all"
          >
            <span>START NEW ANALYSIS</span>
          </Link>

          <a
            href="#methodology"
            className="w-full sm:w-auto px-6 py-3 text-soma-muted hover:text-soma-primary underline transition-colors"
          >
            Explore Methodology
          </a>
        </div>

        {/* Lunar Surface Imagery Banner */}
        <div className="w-full mt-16 rounded border border-soma-border overflow-hidden bg-soma-secondary shadow-panel relative group">
          <div className="telemetry-grid h-80 md:h-[420px] w-full flex items-center justify-center bg-cover bg-center relative" style={{ backgroundImage: "url('/favicon.svg')", backgroundSize: '160px' }}>
            <div className="absolute inset-0 bg-gradient-to-t from-soma-bg via-transparent to-transparent opacity-90" />
            
            {/* Mission Overlay HUD */}
            <div className="absolute top-4 left-4 text-left font-mono text-[11px] bg-soma-panel/90 border border-soma-border p-3 rounded backdrop-blur-sm shadow-subtle space-y-1">
              <div className="text-soma-accent font-bold">LROC NAC TARGET: SHACKLETON RIM</div>
              <div className="text-soma-muted">GSD: 0.50 METERS / PIXEL</div>
              <div className="text-soma-muted">SOLAR AZIMUTH: 48.2° | INCIDENCE: 82.1°</div>
              <div className="text-hazard-safe font-semibold">BOULDER DETECTIONS: REAL-TIME INFERENCE</div>
            </div>

            <div className="absolute bottom-4 right-4 font-mono text-[11px] text-soma-muted bg-soma-panel/90 border border-soma-border px-3 py-1.5 rounded">
              NASA PDS & LROC DATA COMPLIANT
            </div>
          </div>
        </div>
      </section>

      {/* How the Detection System Works */}
      <section className="py-16 bg-soma-secondary border-t border-b border-soma-border px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-mono text-soma-accent uppercase tracking-widest mb-1">INSPECTION ARCHITECTURE</div>
            <h2 className="text-2xl md:text-3xl font-bold">How the Detection System Works</h2>
            <p className="text-soma-muted text-sm max-w-xl mx-auto mt-2">
              Processing multi-gigapixel orbital imagery with neural precision without downsampling small hazardous obstacles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
            {/* Step 1 */}
            <div className="bg-soma-panel border border-soma-border p-5 rounded space-y-3">
              <div className="w-8 h-8 rounded bg-soma-bg border border-soma-border flex items-center justify-center text-soma-accent">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-soma-primary font-bold text-sm">1. High-Res Tiled Inference</div>
              <p className="text-soma-muted leading-relaxed font-sans text-xs">
                Orbital swathes are split into overlapping 1024×1024 tiles with 20% spatial overlap to detect boulders down to single-pixel shadows without lossy compression.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-soma-panel border border-soma-border p-5 rounded space-y-3">
              <div className="w-8 h-8 rounded bg-soma-bg border border-soma-border flex items-center justify-center text-soma-accent">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="text-soma-primary font-bold text-sm">2. YOLO11 Detection & NMS</div>
              <p className="text-soma-muted leading-relaxed font-sans text-xs">
                Trained neural models detect illuminated boulder crests and cast shadows. Cross-tile non-maximum suppression eliminates boundary duplicate predictions.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-soma-panel border border-soma-border p-5 rounded space-y-3">
              <div className="w-8 h-8 rounded bg-soma-bg border border-soma-border flex items-center justify-center text-soma-accent">
                <Ruler className="w-4 h-4" />
              </div>
              <div className="text-soma-primary font-bold text-sm">3. Physical Sizing & Hazard Map</div>
              <p className="text-soma-muted leading-relaxed font-sans text-xs">
                Bounding-box derived equivalent diameters are computed using ground sampling distance (m/px) and assigned to a 20×20 risk matrix for landers and rovers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Scientific Methodology */}
      <section id="methodology" className="py-16 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-xs font-mono text-soma-accent uppercase tracking-widest mb-1">AEROSPACE RIGOR</div>
          <h2 className="text-2xl md:text-3xl font-bold">Scientific Methodology & Equations</h2>
          <p className="text-soma-muted text-sm max-w-xl mx-auto mt-2">
            Deterministic risk calculations based on planetary engineering requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Sizing calculation */}
          <div className="bg-soma-panel border border-soma-border p-5 rounded space-y-3">
            <div className="text-soma-accent font-bold text-sm">PHYSICAL DIMENSION ESTIMATION</div>
            <div className="bg-soma-bg p-3 rounded border border-soma-border text-soma-primary font-mono text-[11px] space-y-1">
              <div>W_phys = Width_pixels × Horizontal_Resolution (m/px)</div>
              <div>H_phys = Height_pixels × Vertical_Resolution (m/px)</div>
              <div className="text-soma-accent font-semibold">D_eq = √(W_phys × H_phys)</div>
            </div>
            <p className="text-soma-muted font-sans text-xs leading-relaxed">
              Clearly reported as bounding-box derived equivalent diameters. If camera calibration metadata is absent, the system strictly reports pixel dimensions without fabricating meters.
            </p>
          </div>

          {/* Hazard scoring equation */}
          <div className="bg-soma-panel border border-soma-border p-5 rounded space-y-3">
            <div className="text-soma-accent font-bold text-sm">HAZARD SCORE (0 TO 100)</div>
            <div className="bg-soma-bg p-3 rounded border border-soma-border text-soma-primary font-mono text-[11px] space-y-1">
              <div>Hazard_Score = 100 × (</div>
              <div className="pl-4">W_size × Size_Risk +</div>
              <div className="pl-4">W_density × Density_Risk +</div>
              <div className="pl-4">W_proximity × Proximity_Risk</div>
              <div>)</div>
            </div>
            <p className="text-soma-muted font-sans text-xs leading-relaxed">
              Weights are normalized and sum to 1.0. Terrain cells are classified into SAFE (0-29), CAUTION (30-59), and UNSAFE (60-100) with dynamic threshold adjustments.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-soma-border bg-soma-secondary/80 py-8 px-6 text-xs font-mono text-soma-muted">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="font-bold text-soma-primary text-sm mb-1">soma LUNAR BOULDER HAZARD MAPPER</div>
            <div>Planetary Surface Computer Vision & Landing Site Safety Framework</div>
          </div>
          <div className="text-right text-[11px] text-soma-dim">
            <div>NASA LROC NAC Standard Ground Calibration</div>
            <div>Confidential Mission Planning Tool</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
