import express from 'express';
import { DetectionController } from '../controllers/detection.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/:id/detections', authenticate, DetectionController.listDetections);
router.get('/:id/detections/:detectionId', authenticate, DetectionController.getDetectionById);

export default router;
