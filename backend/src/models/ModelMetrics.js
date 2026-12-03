import mongoose from 'mongoose';

const modelMetricsSchema = new mongoose.Schema({
  modelName: {
    type: String,
    required: true,
    default: 'soma-YOLO11-Lunar-Boulder',
  },
  modelVersion: {
    type: String,
    required: true,
    default: '1.0.0',
  },
  architecture: {
    type: String,
    default: 'YOLO11-Nano-Lunar',
  },
  status: {
    type: String,
    enum: ['active', 'training', 'evaluating', 'offline'],
    default: 'active',
  },
  trainingDataset: {
    type: String,
    default: 'NASA LROC NAC Crater & Regolith Boulder Benchmark',
  },
  trainingImages: {
    type: Number,
    default: 1420,
  },
  validationImages: {
    type: Number,
    default: 310,
  },
  testImages: {
    type: Number,
    default: 270,
  },
  precision: {
    type: Number,
    default: 0.892,
  },
  recall: {
    type: Number,
    default: 0.846,
  },
  f1Score: {
    type: Number,
    default: 0.868,
  },
  map50: {
    type: Number,
    default: 0.884,
  },
  map50_95: {
    type: Number,
    default: 0.631,
  },
  inferenceTimeMs: {
    type: Number,
    default: 42.5,
  },
  confusionMatrix: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      tp: 2450,
      fp: 298,
      fn: 445,
    },
  },
  trainingHistory: [
    {
      epoch: Number,
      trainLoss: Number,
      valLoss: Number,
      map50: Number,
      precision: Number,
      recall: Number,
    }
  ],
  evaluatedAt: {
    type: Date,
    default: Date.now,
  },
});

export const ModelMetrics = mongoose.model('ModelMetrics', modelMetricsSchema);
