import React from 'react';
import { WorkstationLayout } from '../components/layout/WorkstationLayout';
import { DetectionsTable } from '../components/detections/DetectionsTable';
import { TerrainAnalyticsCharts } from '../components/charts/TerrainAnalyticsCharts';
import { BoulderDetailsPanel } from '../components/viewer/BoulderDetailsPanel';
import { useAnalysisStore } from '../store/useAnalysisStore';

export const DetectionResultsPage: React.FC = () => {
  return (
    <WorkstationLayout rightPanel={<BoulderDetailsPanel />}>
      <div className="h-full flex flex-col p-4 space-y-4 overflow-y-auto bg-soma-bg font-mono">
        {/* Analytics Charts */}
        <div className="shrink-0">
          <TerrainAnalyticsCharts />
        </div>

        {/* Full Detections Table */}
        <div className="flex-1 min-h-[400px]">
          <DetectionsTable />
        </div>
      </div>
    </WorkstationLayout>
  );
};
