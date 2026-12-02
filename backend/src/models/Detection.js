import mongoose from 'mongoose';

const detectionSchema = new mongoose.Schema({
  analysisId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis',
    required: true,
    index: true,
  },
  detectionId: {
    type: String,
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  bbox: {
    xMin: { type: Number, required: true },
    yMin: { type: Number, required: true },
    xMax: { type: Number, required: true },
    yMax: { type: Number, required: true },
  },
  center: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  widthPixels: {
    type: Number,
    required: true,
  },
  heightPixels: {
    type: Number,
    required: true,
  },
  physicalWidth: {
    type: Number, // meters, null if GSD unavailable
    default: null,
  },
  physicalHeight: {
    type: Number, // meters, null if GSD unavailable
    default: null,
  },
  equivalentDiameter: {
    type: Number, // sqrt(w * h) meters, null if GSD unavailable
    default: null,
  },
  hazardCategory: {
    type: String,
    enum: ['SAFE', 'CAUTION', 'UNSAFE'],
    default: 'SAFE',
  },
  hazardContribution: {
    type: Number,
    default: 0,
  },
  localTerrainClassification: {
    type: String,
    default: 'SAFE',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

detectionSchema.index({ analysisId: 1, confidence: -1 });

export const Detection = mongoose.model('Detection', detectionSchema);
