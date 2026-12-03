import fs from 'fs';
import path from 'path';
import { Analysis } from '../models/Analysis.js';
import { Detection } from '../models/Detection.js';
import { HazardMap } from '../models/HazardMap.js';
import { AnalysisWorker } from '../workers/analysis.worker.js';
import { HazardService } from './hazard.service.js';

export class AnalysisService {
  static async createAnalysis({
    userId,
    file,
    missionId = 'ARTEMIS-LROC',
    horizontalResolution = null,
    verticalResolution = null,
    resolutionSource = 'unavailable',
    configuration = {},
  }) {
    if (!file) {
      throw new Error('Image file is required for lunar boulder analysis.');
    }

    const analysis = new Analysis({
      userId,
      missionId,
      imageName: file.originalname,
      originalImagePath: file.path,
      horizontalResolution: horizontalResolution ? parseFloat(horizontalResolution) : null,
      verticalResolution: verticalResolution ? parseFloat(verticalResolution) : null,
      resolutionSource: horizontalResolution ? resolutionSource : 'unavailable',
      status: 'QUEUED',
      statusMessage: 'Uploaded successfully. Ready to process.',
      configuration: {
        minConfidence: configuration.minConfidence || 0.25,
        tileSize: configuration.tileSize || 1024,
        overlapPercentage: configuration.overlapPercentage || 20,
        targetVehicle: configuration.targetVehicle || 'lander',
      },
    });

    await analysis.save();

    // Trigger asynchronous worker in the background
    setImmediate(() => {
      AnalysisWorker.processAnalysis(analysis._id).catch(err => {
        console.error(`[Analysis Worker Error] ${err.message}`);
      });
    });

    return analysis;
  }

  static async startAnalysis(analysisId) {
    const analysis = await Analysis.findById(analysisId);
    if (!analysis) {
      throw new Error('Analysis not found');
    }

    analysis.status = 'QUEUED';
    analysis.statusMessage = 'Restarting analysis processing...';
    await analysis.save();

    setImmediate(() => {
      AnalysisWorker.processAnalysis(analysis._id).catch(err => {
        console.error(`[Analysis Worker Error] ${err.message}`);
      });
    });

    return analysis;
  }

  static async getAnalysisById(analysisId) {
    const analysis = await Analysis.findById(analysisId);
    if (!analysis) return null;

    const hazardMap = await HazardMap.findOne({ analysisId });
    return {
      analysis,
      hazardMap,
    };
  }

  static async listAnalyses({ missionId, page = 1, limit = 20 }) {
    const query = {};
    if (missionId) {
      query.missionId = { $regex: missionId, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [analyses, total] = await Promise.all([
      Analysis.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Analysis.countDocuments(query),
    ]);

    return {
      analyses,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async deleteAnalysis(analysisId) {
    const analysis = await Analysis.findById(analysisId);
    if (!analysis) return false;

    // Delete associated detections and hazard map
    await Detection.deleteMany({ analysisId });
    await HazardMap.deleteMany({ analysisId });

    // Clean up original image file if exists
    if (analysis.originalImagePath && fs.existsSync(analysis.originalImagePath)) {
      try {
        fs.unlinkSync(analysis.originalImagePath);
      } catch (e) {
        console.warn(`[Cleanup] Failed to unlink ${analysis.originalImagePath}: ${e.message}`);
      }
    }

    await Analysis.findByIdAndDelete(analysisId);
    return true;
  }

  static async recalculateHazard(analysisId, hazardConfiguration) {
    const analysis = await Analysis.findById(analysisId);
    if (!analysis) {
      throw new Error('Analysis not found');
    }

    const detections = await Detection.find({ analysisId });

    // Recalculate without re-running object detection!
    const result = HazardService.generateHazardMap({
      imageWidth: analysis.imageWidth,
      imageHeight: analysis.imageHeight,
      horizontalResolution: analysis.horizontalResolution,
      verticalResolution: analysis.verticalResolution,
      detections,
      config: hazardConfiguration,
    });

    // Update detections in DB with updated hazard category
    const bulkOps = result.classifiedDetections.map((d) => ({
      updateOne: {
        filter: { _id: d._id },
        update: {
          hazardCategory: d.hazardCategory,
          localTerrainClassification: d.localTerrainClassification,
          hazardContribution: d.hazardContribution,
        },
      },
    }));

    if (bulkOps.length > 0) {
      await Detection.bulkWrite(bulkOps);
    }

    // Update or insert HazardMap
    let hazardMap = await HazardMap.findOne({ analysisId });
    if (!hazardMap) {
      hazardMap = new HazardMap({ analysisId });
    }

    hazardMap.gridSize = result.gridSize;
    hazardMap.hazardConfiguration = result.hazardConfiguration;
    hazardMap.cells = result.cells;
    hazardMap.safePercentage = result.safePercentage;
    hazardMap.cautionPercentage = result.cautionPercentage;
    hazardMap.unsafePercentage = result.unsafePercentage;
    hazardMap.generatedAt = new Date();
    await hazardMap.save();

    // Update analysis summaryStats
    analysis.summaryStats.safePercentage = result.safePercentage;
    analysis.summaryStats.cautionPercentage = result.cautionPercentage;
    analysis.summaryStats.unsafePercentage = result.unsafePercentage;
    analysis.configuration.targetVehicle = hazardConfiguration.targetVehicle || analysis.configuration.targetVehicle;
    await analysis.save();

    return {
      analysis,
      hazardMap,
    };
  }
}
