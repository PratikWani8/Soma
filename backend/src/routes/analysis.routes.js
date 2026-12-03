import express from 'express';
import { AnalysisController } from '../controllers/analysis.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.post('/upload', authenticate, upload.single('image'), AnalysisController.upload);
router.post('/:id/start', authenticate, AnalysisController.start);
router.get('/:id', authenticate, AnalysisController.getById);
router.get('/:id/image', AnalysisController.getImage);
router.get('/:id/export/csv', authenticate, AnalysisController.exportCsv);
router.get('/:id/export/json', authenticate, AnalysisController.exportJson);
router.get('/', authenticate, AnalysisController.list);
router.delete('/:id', authenticate, AnalysisController.delete);

export default router;
