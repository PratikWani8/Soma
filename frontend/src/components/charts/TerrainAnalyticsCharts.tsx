import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie, 
  Legend 
} from 'recharts';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { Detection } from '../../types';

export const TerrainAnalyticsCharts: React.FC = () => {
  const { currentAnalysis, detections, hazardMap } = useAnalysisStore();

  // 1. Boulder Size Distribution Histogram (in meters or pixels)
  const sizeDistribution = useMemo(() => {
    if (!detections || detections.length === 0) return [];
    const hasMeters = detections.some((d) => d.equivalentDiameter !== null);

    if (hasMeters) {
      // Buckets: <0.5m, 0.5-1.0m, 1.0-1.5m, 1.5-2.0m, 2.0-3.0m, >3.0m
      const buckets = [
        { range: '<0.5m', count: 0 },
        { range: '0.5-1.0m', count: 0 },
        { range: '1.0-1.5m', count: 0 },
        { range: '1.5-2.0m', count: 0 },
        { range: '2.0-3.0m', count: 0 },
        { range: '>3.0m', count: 0 },
      ];

      detections.forEach((d) => {
        const diam = d.equivalentDiameter || 0;
        if (diam < 0.5) buckets[0].count++;
        else if (diam < 1.0) buckets[1].count++;
        else if (diam < 1.5) buckets[2].count++;
        else if (diam < 2.0) buckets[3].count++;
        else if (diam < 3.0) buckets[4].count++;
        else buckets[5].count++;
      });

      return buckets;
    } else {
      // Pixel bins
      const buckets = [
        { range: '<15px', count: 0 },
        { range: '15-25px', count: 0 },
        { range: '25-35px', count: 0 },
        { range: '35-50px', count: 0 },
        { range: '>50px', count: 0 },
      ];

      detections.forEach((d) => {
        const diam = Math.sqrt(d.widthPixels * d.heightPixels);
        if (diam < 15) buckets[0].count++;
        else if (diam < 25) buckets[1].count++;
        else if (diam < 35) buckets[2].count++;
        else if (diam < 50) buckets[3].count++;
        else buckets[4].count++;
      });

      return buckets;
    }
  }, [detections]);

  // 2. Detection Confidence Score Histogram
  const confidenceDistribution = useMemo(() => {
    if (!detections || detections.length === 0) return [];
    const buckets = [
      { bin: '20-35%', count: 0 },
      { bin: '35-50%', count: 0 },
      { bin: '50-65%', count: 0 },
      { bin: '65-80%', count: 0 },
      { bin: '80-95%', count: 0 },
      { bin: '95-100%', count: 0 },
    ];

    detections.forEach((d) => {
      const c = d.confidence;
      if (c < 0.35) buckets[0].count++;
      else if (c < 0.50) buckets[1].count++;
      else if (c < 0.65) buckets[2].count++;
      else if (c < 0.80) buckets[3].count++;
      else if (c < 0.95) buckets[4].count++;
      else buckets[5].count++;
    });

    return buckets;
  }, [detections]);

  // 3. Terrain Hazard Classification Share
  const hazardShareData = useMemo(() => {
    if (!currentAnalysis?.summaryStats) return [];
    return [
      { name: 'SAFE', value: currentAnalysis.summaryStats.safePercentage || 0, color: '#55A878' },
      { name: 'CAUTION', value: currentAnalysis.summaryStats.cautionPercentage || 0, color: '#D7A94E' },
      { name: 'UNSAFE', value: currentAnalysis.summaryStats.unsafePercentage || 0, color: '#D96A5D' },
    ];
  }, [currentAnalysis]);

  if (!detections || detections.length === 0) {
    return (
      <div className="p-8 text-center text-soma-dim font-mono text-xs">
        No boulder analysis data loaded. Run a new analysis or load an existing mission to view morphometric analytics.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono text-xs">
      {/* Chart 1: Boulder Dimension Distribution */}
      <div className="bg-soma-panel border border-soma-border p-3.5 rounded flex flex-col">
        <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-2 border-b border-soma-border/60 pb-1">
          BOULDER SIZE DISTRIBUTION
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sizeDistribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <XAxis dataKey="range" stroke="#929D90" fontSize={10} tickLine={false} />
              <YAxis stroke="#929D90" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#181C18', borderColor: '#343B34', color: '#E8EDE5', fontSize: '11px' }}
                cursor={{ fill: 'rgba(183, 201, 154, 0.08)' }}
              />
              <Bar dataKey="count" fill="#B7C99A" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Neural Confidence Distribution */}
      <div className="bg-soma-panel border border-soma-border p-3.5 rounded flex flex-col">
        <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-2 border-b border-soma-border/60 pb-1">
          DETECTION CONFIDENCE SPREAD
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={confidenceDistribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <XAxis dataKey="bin" stroke="#929D90" fontSize={10} tickLine={false} />
              <YAxis stroke="#929D90" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#181C18', borderColor: '#343B34', color: '#E8EDE5', fontSize: '11px' }}
                cursor={{ fill: 'rgba(183, 201, 154, 0.08)' }}
              />
              <Bar dataKey="count" fill="#A8B7CF" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Terrain Safety Share */}
      <div className="bg-soma-panel border border-soma-border p-3.5 rounded flex flex-col">
        <div className="text-[11px] text-soma-dim uppercase tracking-wider mb-2 border-b border-soma-border/60 pb-1">
          TERRAIN SAFETY PERCENTAGES
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={hazardShareData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={65}
                paddingAngle={2}
              >
                {hazardShareData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#181C18', borderColor: '#343B34', color: '#E8EDE5', fontSize: '11px' }}
                formatter={(val: number) => [`${val}%`, 'Surface Share']}
              />
              <Legend 
                verticalAlign="bottom" 
                height={28} 
                wrapperStyle={{ fontSize: '10px', color: '#929D90' }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
