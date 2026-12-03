import { Detection } from '../models/Detection.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class DetectionController {
  static async listDetections(req, res, next) {
    try {
      const { id } = req.params;
      const { minConfidence, hazardCategory, search, sort = 'confidence', order = 'desc', page = 1, limit = 100 } = req.query;

      const filter = { analysisId: id };

      if (minConfidence) {
        filter.confidence = { $gte: parseFloat(minConfidence) };
      }

      if (hazardCategory) {
        filter.hazardCategory = hazardCategory.toUpperCase();
      }

      if (search) {
        filter.detectionId = { $regex: search, $options: 'i' };
      }

      const sortOptions = {};
      sortOptions[sort] = order === 'asc' ? 1 : -1;

      const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
      const [detections, total] = await Promise.all([
        Detection.find(filter).sort(sortOptions).skip(skip).limit(parseInt(limit, 10)),
        Detection.countDocuments(filter),
      ]);

      return successResponse(res, {
        detections,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total,
          totalPages: Math.ceil(total / parseInt(limit, 10)),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async getDetectionById(req, res, next) {
    try {
      const { id, detectionId } = req.params;
      const detection = await Detection.findOne({
        analysisId: id,
        $or: [{ _id: detectionId }, { detectionId }],
      });

      if (!detection) {
        return errorResponse(res, 'Detection not found', 404);
      }

      return successResponse(res, detection);
    } catch (err) {
      next(err);
    }
  }
}
