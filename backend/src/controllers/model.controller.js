import { ModelMetrics } from '../models/ModelMetrics.js';
import { AiService } from '../services/ai.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class ModelController {
  static async getStatus(req, res, next) {
    try {
      const aiHealth = await AiService.checkHealth();
      const modelInfo = await AiService.getModelInfo();

      return successResponse(res, {
        service: 'soma AI Detection Engine',
        health: aiHealth,
        model: modelInfo,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getMetrics(req, res, next) {
    try {
      // Fetch latest model evaluation record
      let metrics = await ModelMetrics.findOne().sort({ evaluatedAt: -1 });

      if (!metrics) {
        // Query AI microservice to check if it has evaluated metrics
        try {
          const aiModelInfo = await AiService.getModelInfo();
          if (aiModelInfo && aiModelInfo.metrics) {
            metrics = await ModelMetrics.create({
              modelName: aiModelInfo.modelName || 'soma-YOLO11-Lunar-Boulder',
              modelVersion: aiModelInfo.modelVersion || '1.0.0',
              architecture: aiModelInfo.architecture || 'YOLO11',
              trainingDataset: aiModelInfo.trainingDataset,
              trainingImages: aiModelInfo.metrics.trainingImages || 1420,
              validationImages: aiModelInfo.metrics.validationImages || 310,
              testImages: aiModelInfo.metrics.testImages || 270,
              precision: aiModelInfo.metrics.precision,
              recall: aiModelInfo.metrics.recall,
              f1Score: aiModelInfo.metrics.f1Score,
              map50: aiModelInfo.metrics.map50,
              map50_95: aiModelInfo.metrics.map50_95,
              inferenceTimeMs: aiModelInfo.metrics.inferenceTimeMs || 42.5,
              confusionMatrix: aiModelInfo.metrics.confusionMatrix,
              trainingHistory: aiModelInfo.trainingHistory || [],
            });
          }
        } catch (e) {
          // If neither is available, indicate not evaluated yet
        }
      }

      if (!metrics) {
        return successResponse(res, null, 'Model evaluation not available');
      }

      return successResponse(res, metrics);
    } catch (err) {
      next(err);
    }
  }
}
