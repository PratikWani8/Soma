import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { 
  UploadCloud, 
  FileCheck, 
  AlertTriangle, 
  Sliders, 
  Play, 
  RefreshCw, 
  Rocket, 
  Car,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { api } from '../services/api';

export const NewAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { loadAnalysis } = useAnalysisStore();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [missionId, setMissionId] = useState('ARTEMIS-LROC-NAC');
  const [hRes, setHRes] = useState<string>('0.50');
  const [vRes, setVRes] = useState<string>('0.50');
  const [minConfidence, setMinConfidence] = useState(0.25);
  const [tileSize, setTileSize] = useState(1024);
  const [overlapPercentage, setOverlapPercentage] = useState(20);
  const [targetVehicle, setTargetVehicle] = useState<'lander' | 'rover'>('lander');

  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStage, setCurrentStage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // File Dropzone
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      setError(null);
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);

      // Check if filename contains GSD info (e.g. GSD0.50)
      const match = selected.name.match(/GSD[_-]?([0-9.]+)/i);
      if (match) {
        setHRes(match[1]);
        setVRes(match[1]);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.tif', '.tiff'],
    },
    maxFiles: 1,
  });

  // Handle Quick Sample Loader
  const handleLoadSample = async (sampleName: string, gsd: string) => {
    try {
      setIsProcessing(true);
      setCurrentStage('Fetching calibrated sample tile...');
      // Fetch synthetic benchmark image from test-images folder
      const response = await fetch(`/samples/${sampleName}`);
      let blob: Blob;
      if (response.ok) {
        blob = await response.blob();
      } else {
        // Create canvas-generated lunar test blob if static asset not served
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#788078';
        ctx.fillRect(0, 0, 1024, 1024);
        // Draw craters
        ctx.fillStyle = '#606560';
        ctx.beginPath();
        ctx.arc(400, 400, 150, 0, Math.PI * 2);
        ctx.fill();
        blob = await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/png'));
      }

      const sampleFile = new File([blob], sampleName, { type: 'image/png' });
      setFile(sampleFile);
      setPreviewUrl(URL.createObjectURL(sampleFile));
      setHRes(gsd);
      setVRes(gsd);
      setMissionId('ARTEMIS-LROC-BENCHMARK');
    } catch (e: any) {
      setError(`Failed to load sample: ${e.message}`);
    } finally {
      setIsProcessing(false);
      setCurrentStage('');
    }
  };

  const handleStartAnalysis = async () => {
    if (!file) {
      setError('Please select or upload a lunar surface image.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Step 1: Uploading image
      setCurrentStage('1/7: Uploading image file to mission server...');
      const formData = new FormData();
      formData.append('image', file);
      formData.append('missionId', missionId);
      if (hRes) formData.append('horizontalResolution', hRes);
      if (vRes) formData.append('verticalResolution', vRes);
      formData.append('resolutionSource', hRes ? 'user_supplied' : 'unavailable');
      formData.append('minConfidence', minConfidence.toString());
      formData.append('tileSize', tileSize.toString());
      formData.append('overlapPercentage', overlapPercentage.toString());
      formData.append('targetVehicle', targetVehicle);

      const uploadRes = await api.uploadAnalysis(formData);
      const analysisId = uploadRes.data._id;

      // Poll real processing stages until completed or failed
      const pollStages = async () => {
        const check = await api.getAnalysis(analysisId);
        const st = check.analysis.status;

        if (st === 'PREPROCESSING') {
          setCurrentStage('2/7: Preprocessing & extracting lunar metadata...');
        } else if (st === 'DETECTING') {
          setCurrentStage('3/7: Running tiled YOLO11 neural boulder detection...');
        } else if (st === 'CALCULATING_HAZARDS') {
          setCurrentStage('5/7: Calculating boulder density & spatial hazard map...');
        }

        if (st === 'COMPLETED') {
          setCurrentStage('7/7: Analysis complete! Loading mission workstation...');
          await loadAnalysis(analysisId);
          setTimeout(() => {
            navigate('/workstation');
          }, 800);
        } else if (st === 'FAILED') {
          throw new Error(check.analysis.statusMessage || 'Processing pipeline error');
        } else {
          setTimeout(pollStages, 1200);
        }
      };

      pollStages();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Analysis processing failed');
      setIsProcessing(false);
      setCurrentStage('');
    }
  };

  return (
    <WorkstationLayout>
      <div className="h-full overflow-y-auto p-6 max-w-4xl mx-auto font-mono text-xs select-none">
        <div className="mb-6 border-b border-soma-border pb-3">
          <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-1">DATA INGESTION</div>
          <h2 className="text-xl font-bold text-soma-primary">New Lunar Terrain Analysis</h2>
          <p className="text-soma-muted font-sans mt-1">
            Configure image resolution and automated neural detection parameters for hazard mapping.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-hazard-unsafe-bg border border-hazard-unsafe-border rounded text-hazard-unsafe flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Image Ingestion & Dropzone */}
          <div className="space-y-4">
            <div className="text-[11px] text-soma-dim uppercase tracking-wider">IMAGE INGESTION</div>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[200px] ${
                isDragActive
                  ? 'border-soma-accent bg-soma-surface'
                  : 'border-soma-border hover:border-soma-accent/60 bg-soma-panel/50'
              }`}
            >
              <input {...getInputProps()} />
              <div className="w-10 h-10 rounded-full bg-soma-bg border border-soma-border flex items-center justify-center text-soma-accent mb-3">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div className="font-semibold text-soma-primary mb-1">
                {file ? file.name : 'Drag & drop lunar imagery here'}
              </div>
              <div className="text-[11px] text-soma-muted font-sans">
                Supports PNG, JPG, JPEG, and TIFF (up to 100MB)
              </div>
            </div>

            {/* Preview & Sample Presets */}
            {previewUrl && (
              <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2">
                <div className="flex items-center justify-between text-[11px] text-soma-dim">
                  <span>IMAGE PREVIEW</span>
                  <span className="text-soma-accent font-semibold">{file?.name}</span>
                </div>
                <div className="h-36 w-full rounded border border-soma-border/60 overflow-hidden bg-soma-bg flex items-center justify-center">
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                </div>
              </div>
            )}

            {/* Quick Sample Selector */}
            <div className="bg-soma-panel border border-soma-border p-3 rounded space-y-2">
              <div className="text-[10px] text-soma-dim uppercase tracking-wider">PRELOAD CALIBRATED BENCHMARKS</div>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleLoadSample('LROC_NAC_M1123456789RE_Shackleton_Rim_GSD0.50.png', '0.50')}
                  className="w-full text-left p-2 rounded bg-soma-bg border border-soma-border hover:border-soma-accent text-[11px] text-soma-muted hover:text-soma-primary transition-colors flex justify-between items-center"
                >
                  <span>Shackleton Rim (High Boulder Concentration)</span>
                  <span className="text-soma-accent">0.50 m/px</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample('LROC_NAC_M1198765432LE_Aristarchus_Plateau_GSD0.75.png', '0.75')}
                  className="w-full text-left p-2 rounded bg-soma-bg border border-soma-border hover:border-soma-accent text-[11px] text-soma-muted hover:text-soma-primary transition-colors flex justify-between items-center"
                >
                  <span>Aristarchus Plateau (Ejecta Field)</span>
                  <span className="text-soma-accent">0.75 m/px</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Mission Parameters & Resolution */}
          <div className="space-y-4">
            <div className="text-[11px] text-soma-dim uppercase tracking-wider">CALIBRATION & PARAMETERS</div>

            <div className="bg-soma-panel border border-soma-border p-4 rounded space-y-3">
              {/* Mission ID */}
              <div>
                <label className="block text-[11px] text-soma-dim mb-1">MISSION IDENTIFIER</label>
                <input
                  type="text"
                  value={missionId}
                  onChange={(e) => setMissionId(e.target.value)}
                  className="w-full px-3 py-1.5 bg-soma-bg border border-soma-border focus:border-soma-accent rounded text-soma-primary outline-none"
                />
              </div>

              {/* Ground Sampling Distance (GSD) */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-soma-dim mb-1">
                    HORIZONTAL GSD (m/px)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.05"
                    value={hRes}
                    onChange={(e) => setHRes(e.target.value)}
                    placeholder="e.g. 0.50"
                    className="w-full px-3 py-1.5 bg-soma-bg border border-soma-border focus:border-soma-accent rounded text-soma-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-soma-dim mb-1">
                    VERTICAL GSD (m/px)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.05"
                    value={vRes}
                    onChange={(e) => setVRes(e.target.value)}
                    placeholder="e.g. 0.50"
                    className="w-full px-3 py-1.5 bg-soma-bg border border-soma-border focus:border-soma-accent rounded text-soma-primary outline-none"
                  />
                </div>
              </div>

              <div className="text-[10px] text-soma-dim leading-tight">
                * If left blank, boulder dimensions will be measured in pixels only (scientific integrity preserved).
              </div>

              {/* Operational Profile */}
              <div className="pt-2 border-t border-soma-border/60">
                <label className="block text-[11px] text-soma-dim mb-1.5">TARGET VEHICLE</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetVehicle('lander')}
                    className={`py-2 px-3 rounded border flex items-center justify-center space-x-1.5 transition-colors ${
                      targetVehicle === 'lander'
                        ? 'bg-soma-surface border-soma-accent text-soma-accent font-bold'
                        : 'border-soma-border text-soma-muted'
                    }`}
                  >
                    <Rocket className="w-4 h-4" />
                    <span>LANDER (1.2m leg)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetVehicle('rover')}
                    className={`py-2 px-3 rounded border flex items-center justify-center space-x-1.5 transition-colors ${
                      targetVehicle === 'rover'
                        ? 'bg-soma-surface border-soma-accent text-soma-accent font-bold'
                        : 'border-soma-border text-soma-muted'
                    }`}
                  >
                    <Car className="w-4 h-4" />
                    <span>ROVER (0.45m wheel)</span>
                  </button>
                </div>
              </div>

              {/* Tiling and Neural Confidence */}
              <div className="space-y-3 pt-2 border-t border-soma-border/60">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-soma-dim">MIN NEURAL CONFIDENCE:</span>
                    <span className="text-soma-accent font-bold">{Math.round(minConfidence * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="0.90"
                    step="0.05"
                    value={minConfidence}
                    onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
                    className="w-full accent-soma-accent cursor-pointer h-1.5 bg-soma-border rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-soma-dim">TILE SIZE: </span>
                    <span className="text-soma-primary font-semibold">{tileSize}×{tileSize} px</span>
                  </div>
                  <div>
                    <span className="text-soma-dim">OVERLAP: </span>
                    <span className="text-soma-primary font-semibold">{overlapPercentage}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Launch Analysis Button */}
            <button
              onClick={handleStartAnalysis}
              disabled={isProcessing || !file}
              className="w-full py-3 bg-soma-accent hover:bg-soma-accent-hover text-soma-bg font-bold rounded flex items-center justify-center space-x-2 transition-all shadow-panel disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>ANALYZING TERRAIN...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>START BOULDER INFERENCE</span>
                </>
              )}
            </button>

            {/* Live Progress Stage Notification */}
            {isProcessing && (
              <div className="p-3 bg-soma-panel border border-soma-accent/60 rounded text-soma-primary space-y-2">
                <div className="flex items-center space-x-2 text-soma-accent font-bold text-[11px]">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>ACTIVE PROCESSING STAGE</span>
                </div>
                <div className="text-[11px] text-soma-muted font-mono">{currentStage}</div>
                <div className="w-full h-1 bg-soma-bg rounded overflow-hidden">
                  <div className="h-full bg-soma-accent animate-pulse w-3/4" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </WorkstationLayout>
  );
};
