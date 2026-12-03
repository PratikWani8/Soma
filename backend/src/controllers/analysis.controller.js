import path from 'path';
import fs from 'fs';
import { AnalysisService } from '../services/analysis.service.js';
import { Detection } from '../models/Detection.js';
import { HazardMap } from '../models/HazardMap.js';
import { ExportService } from '../services/export.service.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { analysisConfigSchema } from '../utils/validators.js';

export class AnalysisController {
  static async upload(req, res, next) {
    try {
      if (!req.file) {
        return errorResponse(res, 'No image file uploaded. Supported: PNG, JPG, JPEG, TIFF', 400);
      }

      // Parse optional configuration fields from body
      const parsedConfig = analysisConfigSchema.parse(req.body);

      const analysis = await AnalysisService.createAnalysis({
        userId: req.user._id,
        file: req.file,
        missionId: parsedConfig.missionId,
        horizontalResolution: parsedConfig.horizontalResolution,
        verticalResolution: parsedConfig.verticalResolution,
        resolutionSource: parsedConfig.horizontalResolution ? 'user_supplied' : 'unavailable',
        configuration: {
          minConfidence: parsedConfig.minConfidence,
          tileSize: parsedConfig.tileSize,
          overlapPercentage: parsedConfig.overlapPercentage,
          targetVehicle: parsedConfig.targetVehicle,
        },
      });

      return successResponse(res, analysis, 'Analysis record created and queued for processing', 201);
    } catch (err) {
      next(err);
    }
  }

  static async start(req, res, next) {
    try {
      const { id } = req.params;
      const analysis = await AnalysisService.startAnalysis(id);
      return successResponse(res, analysis, 'Analysis restarted');
    } catch (err) {
      next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AnalysisService.getAnalysisById(id);
      if (!result || !result.analysis) {
        return errorResponse(res, 'Analysis not found', 404);
      }
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async list(req, res, next) {
    try {
      const { missionId, page, limit } = req.query;
      const result = await AnalysisService.listAnalyses({ missionId, page, limit });
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const deleted = await AnalysisService.deleteAnalysis(id);
      if (!deleted) {
        return errorResponse(res, 'Analysis not found', 404);
      }
      return successResponse(res, { deleted: true }, 'Analysis deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getImage(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AnalysisService.getAnalysisById(id);
      if (!result || !result.analysis) {
        return errorResponse(res, 'Analysis not found', 404);
      }

      const filePath = path.resolve(result.analysis.originalImagePath);
      if (!fs.existsSync(filePath)) {
        return errorResponse(res, 'Original image file missing from server storage', 404);
      }

      return res.sendFile(filePath);
    } catch (err) {
      next(err);
    }
  }

  static async exportCsv(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AnalysisService.getAnalysisById(id);
      if (!result || !result.analysis) {
        return errorResponse(res, 'Analysis not found', 404);
      }

      const detections = await Detection.find({ analysisId: id }).sort({ confidence: -1 });
      const csvData = ExportService.generateDetectionsCsv(result.analysis, detections);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="soma_${result.analysis.missionId}_detections.csv"`);
      return res.send(csvData);
    } catch (err) {
      next(err);
    }
  }

  static async exportJson(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AnalysisService.getAnalysisById(id);
      if (!result || !result.analysis) {
        return errorResponse(res, 'Analysis not found', 404);
      }

      const detections = await Detection.find({ analysisId: id }).sort({ confidence: -1 });
      const jsonData = ExportService.generateAnalysisJson(result.analysis, detections, result.hazardMap);

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="soma_${result.analysis.missionId}_analysis.json"`);
      return res.send(jsonData);
    } catch (err) {
      next(err);
    }
  }
}
