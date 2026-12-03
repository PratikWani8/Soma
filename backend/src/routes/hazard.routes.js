import express from 'express';
import { HazardController } from '../controllers/hazard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/:id/hazard-map', authenticate, HazardController.getHazardMap);
router.put('/:id/hazard-config', authenticate, HazardController.recalculate);
router.post('/:id/hazard/recalculate', authenticate, HazardController.recalculate);

export default router;
