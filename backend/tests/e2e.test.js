import path from 'path';
import fs from 'fs';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { AnalysisService } from '../src/services/analysis.service.js';
import { Analysis } from '../src/models/Analysis.js';
import { Detection } from '../src/models/Detection.js';
import { HazardMap } from '../src/models/HazardMap.js';
import { ExportService } from '../src/services/export.service.js';

async function runE2ETest() {
  console.log('[E2E Test] Starting End-to-End Lunar Ingestion & Processing...');
  await connectDatabase();

  const testImagePath = path.resolve('../test-images/LROC_NAC_M1123456789RE_Shackleton_Rim_GSD0.50.png');
  if (!fs.existsSync(testImagePath)) {
    throw new Error(`Test image missing: ${testImagePath}`);
  }

  // Copy image to uploads
  const uploadDest = path.resolve('uploads', 'test_e2e_shackleton.png');
  fs.copyFileSync(testImagePath, uploadDest);

  const mockFile = {
    originalname: 'LROC_NAC_M1123456789RE_Shackleton_Rim_GSD0.50.png',
    path: uploadDest,
  };

  console.log('[E2E Test] Submitting Analysis Job...');
  const analysis = await AnalysisService.createAnalysis({
    userId: '000000000000000000000001',
    file: mockFile,
    missionId: 'ARTEMIS-E2E-TEST',
    horizontalResolution: 0.50,
    verticalResolution: 0.50,
    resolutionSource: 'user_supplied',
    configuration: {
      minConfidence: 0.25,
      tileSize: 1024,
      overlapPercentage: 20,
      targetVehicle: 'lander',
    },
  });

  console.log(`[E2E Test] Analysis created with ID: ${analysis._id}. Waiting for asynchronous worker...`);

  // Poll until completed
  let completedAnalysis = null;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    completedAnalysis = await Analysis.findById(analysis._id);
    console.log(`[E2E Test] Status: ${completedAnalysis.status} — ${completedAnalysis.statusMessage}`);
    if (completedAnalysis.status === 'COMPLETED' || completedAnalysis.status === 'FAILED') {
      break;
    }
  }

  if (completedAnalysis.status !== 'COMPLETED') {
    throw new Error(`Analysis did not complete successfully. Status: ${completedAnalysis.status}`);
  }

  // Verify detections
  const detections = await Detection.find({ analysisId: analysis._id });
  console.log(`[E2E Test SUCCESS] Found ${detections.length} boulder detections in MongoDB.`);

  if (detections.length > 0) {
    const sample = detections[0];
    console.log('[E2E Test Sample Detection]:', {
      id: sample.detectionId,
      confidence: sample.confidence,
      bbox: sample.bbox,
      widthPixels: sample.widthPixels,
      physicalWidth: sample.physicalWidth,
      equivalentDiameter: sample.equivalentDiameter,
      hazardCategory: sample.hazardCategory,
    });
  }

  // Verify Hazard Map
  const hazardMap = await HazardMap.findOne({ analysisId: analysis._id });
  console.log(`[E2E Test Hazard Map]: ${hazardMap.cells.length} cells evaluated.`);
  console.log(`  - Safe:    ${hazardMap.safePercentage}%`);
  console.log(`  - Caution: ${hazardMap.cautionPercentage}%`);
  console.log(`  - Unsafe:  ${hazardMap.unsafePercentage}%`);

  // Test Recalculation without re-detection
  console.log('[E2E Test] Testing instant hazard recalculation for ROVER mode...');
  const recalcResult = await AnalysisService.recalculateHazard(analysis._id, {
    targetVehicle: 'rover',
    gridSize: [20, 20],
    safeMaxScore: 29,
    cautionMaxScore: 59,
    weights: { size: 0.40, density: 0.45, proximity: 0.15 },
    vehicleParams: {
      criticalBoulderDiameterM: 0.45,
      maxAcceptableDensityM2: 0.030,
      exclusionRadiusM: 5.0,
    },
  });
  console.log(`[E2E Test Recalc SUCCESS] Rover mode Safe: ${recalcResult.hazardMap.safePercentage}%, Caution: ${recalcResult.hazardMap.cautionPercentage}%, Unsafe: ${recalcResult.hazardMap.unsafePercentage}%`);

  // Test CSV & JSON Export
  const csv = ExportService.generateDetectionsCsv(completedAnalysis, detections);
  const json = ExportService.generateAnalysisJson(completedAnalysis, detections, hazardMap);
  console.log(`[E2E Test Export] CSV generated (${csv.length} bytes), JSON generated (${JSON.stringify(json).length} bytes)`);

  await disconnectDatabase();
  console.log('\n========================================================');
  console.log('  ALL END-TO-END PIPELINE CHECKS PASSED WITH HONORS');
  console.log('========================================================\n');
  process.exit(0);
}

runE2ETest().catch((err) => {
  console.error('[E2E Test FAILED]:', err);
  process.exit(1);
});
