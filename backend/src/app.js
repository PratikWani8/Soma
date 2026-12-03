import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.routes.js';
import analysisRoutes from './routes/analysis.routes.js';
import detectionRoutes from './routes/detection.routes.js';
import hazardRoutes from './routes/hazard.routes.js';
import modelRoutes from './routes/model.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { successResponse } from './utils/response.js';
import { config } from './config/environment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Enable CORS
app.use(cors({
  origin: '*', // Allow local frontend during development
  credentials: true,
}));

// HTTP Logging
if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static file serving for uploads & processed outputs
app.use('/uploads', express.static(path.resolve(process.cwd(), config.uploadDir)));
app.use('/processed', express.static(path.resolve(process.cwd(), config.processedDir)));

// System Health Check Endpoint
app.get('/api/health', (req, res) => {
  return successResponse(res, {
    status: 'ONLINE',
    service: 'soma Lunar Hazard Mapper API',
    version: '1.0.0',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  }, 'Mission Control Backend Operational');
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/analysis', detectionRoutes);
app.use('/api/analysis', hazardRoutes);
app.use('/api/model', modelRoutes);

// Centralized Error Handler
app.use(errorHandler);

export default app;
