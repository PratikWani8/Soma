import express from 'express';
import { ModelController } from '../controllers/model.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/status', ModelController.getStatus);
router.get('/metrics', ModelController.getMetrics);

export default router;
