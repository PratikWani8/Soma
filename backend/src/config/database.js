import mongoose from 'mongoose';
import { config } from './environment.js';

let mongoMemoryServerInstance = null;

export async function connectDatabase() {
  const mongooseOptions = {
    serverSelectionTimeoutMS: 3000,
  };

  try {
    console.log(`[DB] Attempting connection to MongoDB at: ${config.mongodbUri}`);
    await mongoose.connect(config.mongodbUri, mongooseOptions);
    console.log('[DB] Successfully connected to external MongoDB instance.');
  } catch (err) {
    console.warn(`[DB] External MongoDB connection failed (${err.message}).`);
    
    // Fallback to in-memory MongoDB for resilient zero-dependency local running
    try {
      console.log('[DB] Initializing embedded in-memory MongoDB instance for development...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryServerInstance = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServerInstance.getUri();
      console.log(`[DB] In-memory MongoDB running at: ${memoryUri}`);
      await mongoose.connect(memoryUri);
      console.log('[DB] Successfully connected to in-memory MongoDB instance.');
    } catch (memErr) {
      console.error('[DB] Failed to start fallback MongoDB:', memErr.message);
      throw memErr;
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error('[DB] Mongoose connection runtime error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] Mongoose connection lost.');
  });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (mongoMemoryServerInstance) {
    await mongoMemoryServerInstance.stop();
  }
}
