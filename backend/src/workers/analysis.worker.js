import path from 'path';
import { Analysis } from '../models/Analysis.js';
import { Detection } from '../models/Detection.js';
import { HazardMap } from '../models/HazardMap.js';
import { ImageService } from '../services/image.service.js';
import { AiService } from '../services/ai.service.js';
import { HazardService } from '../services/hazard.service.js';

export class AnalysisWorker {
  static async processAnalysis(analysisId) {
    const startTime = Date.now();
    console.log(`[Worker] Starting analysis processing for ID: ${analysisId}`);

    try {
      const analysis = await Analysis.findById(analysisId);
      if (!analysis) {
        throw new Error(`Analysis record ${analysisId} not found in database.`);
      }

      // Step 1: Preprocessing
      analysis.status = 'PREPROCESSING';
      analysis.statusMessage = 'Extracting lunar image metadata and dimensions...';
      await analysis.save();

      const imageAbsPath = path.resolve(analysis.originalImagePath);
      const dimensions = ImageService.getImageDimensions(imageAbsPath);
      analysis.imageWidth = dimensions.width;
      analysis.imageHeight = dimensions.height;

      // Extract filename metadata if resolution was not user-supplied
      if (!analysis.horizontalResolution || !analysis.verticalResolution) {
        const meta = ImageService.extractMetadataFromFilename(analysis.imageName);
        if (meta.detectedGsd) {
          analysis.horizontalResolution = meta.detectedGsd;
          analysis.verticalResolution = meta.detectedGsd;
          analysis.resolutionSource = 'extracted_metadata';
        }
      }
      await analysis.save();

      // Step 2: Boulder Detection via AI microservice
      analysis.status = 'DETECTING';
      analysis.statusMessage = 'Running high-resolution tiled neural network boulder detection...';
      await analysis.save();

      const inferenceResult = await AiService.runInference({
        imagePath: imageAbsPath,
        minConfidence: analysis.configuration.minConfidence || 0.25,
        tileSize: analysis.configuration.tileSize || 1024,
        overlapPercentage: analysis.configuration.overlapPercentage || 20,
        horizontalResolution: analysis.horizontalResolution,
        verticalResolution: analysis.verticalResolution,
      });

      const rawDetections = inferenceResult.detections || [];

      // Step 3: Size Estimation & Hazard Classification
      analysis.status = 'CALCULATING_HAZARDS';
      analysis.statusMessage = 'Evaluating terrain density and calculating spatial hazard metrics...';
      await analysis.save();

      // Format detections for database
      const formattedDetections = rawDetections.map((d, index) => {
        const xMin = d.bbox.x_min !== undefined ? d.bbox.x_min : d.bbox.xMin;
        const yMin = d.bbox.y_min !== undefined ? d.bbox.y_min : d.bbox.yMin;
        const xMax = d.bbox.x_max !== undefined ? d.bbox.x_max : d.bbox.xMax;
        const yMax = d.bbox.y_max !== undefined ? d.bbox.y_max : d.bbox.yMax;
        const wPx = d.width_pixels !== undefined ? d.width_pixels : (xMax - xMin);
        const hPx = d.height_pixels !== undefined ? d.height_pixels : (yMax - yMin);

        const physW = analysis.horizontalResolution ? parseFloat((wPx * analysis.horizontalResolution).toFixed(3)) : null;
        const physH = analysis.verticalResolution ? parseFloat((hPx * analysis.verticalResolution).toFixed(3)) : null;
        const eqDiam = (physW && physH) ? parseFloat(Math.sqrt(physW * physH).toFixed(3)) : null;

        return {
          analysisId: analysis._id,
          detectionId: d.detection_id || `BOULDER_${String(index + 1).padStart(3, '0')}`,
          confidence: d.confidence,
          bbox: { xMin, yMin, xMax, yMax },
          center: d.center || { x: Math.round((xMin + xMax) / 2), y: Math.round((yMin + yMax) / 2) },
          widthPixels: wPx,
          heightPixels: hPx,
          physicalWidth: physW,
          physicalHeight: physH,
          equivalentDiameter: eqDiam,
          hazardCategory: 'SAFE', // calculated by HazardService
        };
      });

      // Run hazard mapping engine
      const hazardResult = HazardService.generateHazardMap({
        imageWidth: analysis.imageWidth,
        imageHeight: analysis.imageHeight,
        horizontalResolution: analysis.horizontalResolution,
        verticalResolution: analysis.verticalResolution,
        detections: formattedDetections,
        config: {
          targetVehicle: analysis.configuration.targetVehicle || 'lander',
          gridSize: [20, 20],
        },
      });

      // Remove existing detections / hazard map if re-running
      await Detection.deleteMany({ analysisId: analysis._id });
      await HazardMap.deleteMany({ analysisId: analysis._id });

      // Save updated detections with classified hazard categories
      if (hazardResult.classifiedDetections && hazardResult.classifiedDetections.length > 0) {
        await Detection.insertMany(hazardResult.classifiedDetections);
      }

      // Save Hazard Map
      const hazardMapDoc = new HazardMap({
        analysisId: analysis._id,
        gridSize: hazardResult.gridSize,
        hazardConfiguration: hazardResult.hazardConfiguration,
        cells: hazardResult.cells,
        safePercentage: hazardResult.safePercentage,
        cautionPercentage: hazardResult.cautionPercentage,
        unsafePercentage: hazardResult.unsafePercentage,
      });
      await hazardMapDoc.save();

      // Compute summary statistics
      const totalCount = formattedDetections.length;
      let sumConf = 0;
      let maxDiam = null;
      let sumDiam = 0;
      let countWithDiam = 0;

      hazardResult.classifiedDetections.forEach((d) => {
        sumConf += d.confidence;
        if (d.equivalentDiameter !== null) {
          if (maxDiam === null || d.equivalentDiameter > maxDiam) maxDiam = d.equivalentDiameter;
          sumDiam += d.equivalentDiameter;
          countWithDiam++;
        }
      });

      const avgConfidence = totalCount > 0 ? parseFloat((sumConf / totalCount).toFixed(3)) : 0;
      const avgDiameter = countWithDiam > 0 ? parseFloat((sumDiam / countWithDiam).toFixed(3)) : null;

      // Finalize analysis record
      const totalTime = Date.now() - startTime;
      analysis.status = 'COMPLETED';
      analysis.statusMessage = 'Analysis successfully completed.';
      analysis.totalDetections = totalCount;
      analysis.processingTime = totalTime;
      analysis.summaryStats = {
        averageConfidence: avgConfidence,
        maxDiameterMeters: maxDiam,
        avgDiameterMeters: avgDiameter,
        safePercentage: hazardResult.safePercentage,
        cautionPercentage: hazardResult.cautionPercentage,
        unsafePercentage: hazardResult.unsafePercentage,
      };

      await analysis.save();
      console.log(`[Worker] Analysis ${analysisId} completed in ${totalTime}ms with ${totalCount} boulders detected.`);
    } catch (err) {
      console.error(`[Worker] Analysis ${analysisId} failed:`, err);
      try {
        await Analysis.findByIdAndUpdate(analysisId, {
          status: 'FAILED',
          statusMessage: `Processing error: ${err.message}`,
          processingTime: Date.now() - startTime,
        });
      } catch (saveErr) {
        console.error('[Worker] Failed to update error status:', saveErr);
      }
    }
  }
}
