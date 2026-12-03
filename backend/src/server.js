import app from './app.js';
import { config } from './config/environment.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import fs from 'fs';
import path from 'path';

// Ensure uploads and processed directories exist
const uploadPath = path.resolve(process.cwd(), config.uploadDir);
const processedPath = path.resolve(process.cwd(), config.processedDir);
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
if (!fs.existsSync(processedPath)) fs.mkdirSync(processedPath, { recursive: true });

async function startServer() {
  try {
    await connectDatabase();

    const server = app.listen(config.port, () => {
      console.log(`[soma] Planetary Science Mission Server running on port ${config.port}`);
      console.log(`[soma] API Health Endpoint: http://localhost:${config.port}/api/health`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[soma] Received ${signal}. Gracefully shutting down...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log('[soma] Server and database connections closed. Safe exit.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[soma] Fatal startup failure:', err);
    process.exit(1);
  }
}

startServer();
