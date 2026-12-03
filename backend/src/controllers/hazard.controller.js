import { HazardMap } from '../models/HazardMap.js';
import { AnalysisService } from '../services/analysis.service.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { hazardConfigSchema } from '../utils/validators.js';

export class HazardController {
  static async getHazardMap(req, res, next) {
    try {
      const { id } = req.params;
      const hazardMap = await HazardMap.findOne({ analysisId: id });
      if (!hazardMap) {
        return errorResponse(res, 'Hazard map not generated for this analysis yet', 404);
      }
      return successResponse(res, hazardMap);
    } catch (err) {
      next(err);
    }
  }

  static async recalculate(req, res, next) {
    try {
      const { id } = req.params;
      const parsedConfig = hazardConfigSchema.parse(req.body);

      const result = await AnalysisService.recalculateHazard(id, parsedConfig);
      return successResponse(res, result, 'Hazard map successfully recalculated with updated thresholds');
    } catch (err) {
      next(err);
    }
  }
}
