import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { WorkstationPage } from './pages/WorkstationPage';
import { NewAnalysisPage } from './pages/NewAnalysisPage';
import { HazardMapPage } from './pages/HazardMapPage';
import { DetectionResultsPage } from './pages/DetectionResultsPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { AnalysisHistoryPage } from './pages/AnalysisHistoryPage';

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/workstation" element={<WorkstationPage />} />
        <Route path="/new-analysis" element={<NewAnalysisPage />} />
        <Route path="/hazard-maps" element={<HazardMapPage />} />
        <Route path="/detections" element={<DetectionResultsPage />} />
        <Route path="/model-performance" element={<ModelPerformancePage />} />
        <Route path="/history" element={<AnalysisHistoryPage />} />
        <Route path="*" element={<Navigate to="/workstation" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
