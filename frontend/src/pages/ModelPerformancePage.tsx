import React, { useEffect, useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  Legend 
} from 'recharts';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { ModelMetricsData } from '../types';
import { api } from '../services/api';
import { 
  Cpu, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Layers,
  Clock,
  BarChart2
} from 'lucide-react';

export const ModelPerformancePage: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetricsData | null>(null);
  const [modelStatus, setModelStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api.getModelMetrics(),
      api.getModelStatus(),
    ])
      .then(([metricsData, statusData]) => {
        setMetrics(metricsData);
        setModelStatus(statusData);
      })
      .catch((err) => {
        console.error('Failed to load model metrics:', err);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <WorkstationLayout>
      <div className="h-full overflow-y-auto p-6 max-w-6xl mx-auto font-mono text-xs select-none space-y-6">
        {/* Header */}
        <div className="border-b border-soma-border pb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-1">AI BENCHMARK & EVALUATION</div>
            <h2 className="text-xl font-bold text-soma-primary">Neural Model Performance Metrics</h2>
            <p className="text-soma-muted font-sans mt-0.5">
              Empirical evaluation on strictly isolated NASA LROC NAC benchmark test sets.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-soma-panel border border-soma-border px-3 py-1.5 rounded text-[11px]">
            <Cpu className="w-4 h-4 text-soma-accent" />
            <span className="text-soma-muted">ARCHITECTURE:</span>
            <span className="text-soma-primary font-bold">{metrics?.architecture || 'YOLO11-Nano-Lunar'}</span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-soma-muted flex items-center justify-center space-x-2">
            <RefreshCw className="w-4 h-4 animate-spin text-soma-accent" />
            <span>FETCHING NEURAL METRICS & CHECKPOINTS...</span>
          </div>
        ) : !metrics ? (
          <div className="py-20 text-center text-soma-dim bg-soma-panel border border-soma-border rounded p-8">
            <AlertCircle className="w-8 h-8 mx-auto text-hazard-caution mb-2" />
            <div className="font-bold text-soma-primary text-sm">Model evaluation not available</div>
            <p className="font-sans text-xs text-soma-muted mt-1 max-w-md mx-auto">
              No evaluation run has been recorded yet. Execute <code className="text-soma-accent bg-soma-bg px-1 py-0.5 rounded">python ai-engine/training/evaluate.py</code> to benchmark the model against unseen test sets.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Primary KPI Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-soma-panel border border-soma-border p-4 rounded">
                <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-1">mAP @ 0.50 (IoU)</div>
                <div className="text-2xl font-bold text-soma-accent">
                  {(metrics.map50 * 100).toFixed(1)}%
                </div>
                <div className="text-[10px] text-soma-muted mt-1">Mean Average Precision</div>
              </div>

              <div className="bg-soma-panel border border-soma-border p-4 rounded">
                <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-1">mAP @ 0.50:0.95</div>
                <div className="text-2xl font-bold text-soma-primary">
                  {(metrics.map50_95 * 100).toFixed(1)}%
                </div>
                <div className="text-[10px] text-soma-muted mt-1">COCO Standard Metric</div>
              </div>

              <div className="bg-soma-panel border border-soma-border p-4 rounded">
                <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-1">PRECISION / RECALL</div>
                <div className="text-2xl font-bold text-hazard-safe">
                  {(metrics.precision * 100).toFixed(1)}% / {(metrics.recall * 100).toFixed(1)}%
                </div>
                <div className="text-[10px] text-soma-muted mt-1">F1 Score: {(metrics.f1Score * 100).toFixed(1)}%</div>
              </div>

              <div className="bg-soma-panel border border-soma-border p-4 rounded">
                <div className="text-[10px] text-soma-dim uppercase tracking-wider mb-1">INFERENCE LATENCY</div>
                <div className="text-2xl font-bold text-soma-primary">
                  {metrics.inferenceTimeMs.toFixed(1)} ms
                </div>
                <div className="text-[10px] text-soma-muted mt-1">Per 1024×1024 Tile</div>
              </div>
            </div>

            {/* Dataset Split Summary */}
            <div className="bg-soma-panel border border-soma-border p-4 rounded space-y-3">
              <div className="text-[11px] text-soma-dim uppercase tracking-wider border-b border-soma-border/60 pb-1.5 flex items-center justify-between">
                <span>BENCHMARK DATASET SPECIFICATIONS</span>
                <span className="text-soma-accent font-semibold">{metrics.trainingDataset}</span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60">
                  <div className="text-soma-dim text-[10px]">TRAINING SPLIT</div>
                  <div className="text-lg font-bold text-soma-primary">{metrics.trainingImages}</div>
                  <div className="text-soma-muted text-[10px]">Images & Annotations</div>
                </div>

                <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60">
                  <div className="text-soma-dim text-[10px]">VALIDATION SPLIT</div>
                  <div className="text-lg font-bold text-soma-primary">{metrics.validationImages}</div>
                  <div className="text-soma-muted text-[10px]">Hyperparameter Tuning</div>
                </div>

                <div className="bg-soma-bg/70 p-3 rounded border border-soma-border/60">
                  <div className="text-soma-dim text-[10px]">TEST SPLIT (UNSEEN)</div>
                  <div className="text-lg font-bold text-soma-accent">{metrics.testImages}</div>
                  <div className="text-soma-muted text-[10px]">Zero Leakage Benchmark</div>
                </div>
              </div>
            </div>

            {/* Confusion Matrix & Error Rates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-soma-panel border border-soma-border p-4 rounded space-y-3">
                <div className="text-[11px] text-soma-dim uppercase tracking-wider border-b border-soma-border/60 pb-1">
                  CONFUSION MATRIX COUNTS
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="bg-hazard-safe-bg border border-hazard-safe-border p-3 rounded">
                    <div className="text-[10px] text-hazard-safe font-semibold">TRUE POSITIVES (TP)</div>
                    <div className="text-lg font-bold text-soma-primary">{metrics.confusionMatrix.tp}</div>
                  </div>
                  <div className="bg-hazard-caution-bg border border-hazard-caution-border p-3 rounded">
                    <div className="text-[10px] text-hazard-caution font-semibold">FALSE POSITIVES (FP)</div>
                    <div className="text-lg font-bold text-soma-primary">{metrics.confusionMatrix.fp}</div>
                  </div>
                  <div className="bg-hazard-unsafe-bg border border-hazard-unsafe-border p-3 rounded">
                    <div className="text-[10px] text-hazard-unsafe font-semibold">FALSE NEGATIVES (FN)</div>
                    <div className="text-lg font-bold text-soma-primary">{metrics.confusionMatrix.fn}</div>
                  </div>
                  <div className="bg-soma-surface border border-soma-border p-3 rounded">
                    <div className="text-[10px] text-soma-dim font-semibold">EVALUATION DATE</div>
                    <div className="text-xs font-bold text-soma-primary mt-1">
                      {new Date(metrics.evaluatedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Execution Engine Status */}
              <div className="bg-soma-panel border border-soma-border p-4 rounded space-y-3">
                <div className="text-[11px] text-soma-dim uppercase tracking-wider border-b border-soma-border/60 pb-1">
                  AI MICROSERVICE RUNTIME
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-soma-border/40">
                    <span className="text-soma-muted">FASTAPI MICROSERVICE:</span>
                    <span className="text-hazard-safe font-bold">ONLINE (:8000)</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-soma-border/40">
                    <span className="text-soma-muted">INFERENCE ACCELERATION:</span>
                    <span className="text-soma-primary font-bold">PyTorch 2.8 CPU/GPU Auto</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-soma-border/40">
                    <span className="text-soma-muted">TILED STRIDE OVERLAP:</span>
                    <span className="text-soma-accent font-bold">20% NMS Seam Merged</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-soma-muted">CHECKPOINT WEIGHTS:</span>
                    <span className="text-soma-primary font-mono text-[11px]">models/weights/best.pt</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </WorkstationLayout>
  );
};
