import mongoose from 'mongoose';

const cellSchema = new mongoose.Schema({
  cellIndex: { type: Number, required: true },
  row: { type: Number, required: true },
  col: { type: Number, required: true },
  pixelBounds: {
    xMin: { type: Number, required: true },
    yMin: { type: Number, required: true },
    xMax: { type: Number, required: true },
    yMax: { type: Number, required: true },
  },
  boulderCount: { type: Number, default: 0 },
  densityM2: { type: Number, default: null }, // boulders / m^2
  densityPixels: { type: Number, default: 0 }, // boulders / 10k px^2
  maxDiameterMeters: { type: Number, default: null },
  avgDiameterMeters: { type: Number, default: null },
  maxDiameterPixels: { type: Number, default: 0 },
  totalFootprintAreaM2: { type: Number, default: null },
  sizeRisk: { type: Number, default: 0 },
  densityRisk: { type: Number, default: 0 },
  proximityRisk: { type: Number, default: 0 },
  hazardScore: { type: Number, default: 0, min: 0, max: 100 },
  classification: {
    type: String,
    enum: ['SAFE', 'CAUTION', 'UNSAFE'],
    default: 'SAFE',
  },
}, { _id: false });

const hazardMapSchema = new mongoose.Schema({
  analysisId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis',
    required: true,
    unique: true,
    index: true,
  },
  gridSize: {
    rows: { type: Number, default: 20 },
    cols: { type: Number, default: 20 },
  },
  hazardConfiguration: {
    targetVehicle: { type: String, default: 'lander' },
    weights: {
      size: { type: Number, default: 0.5 },
      density: { type: Number, default: 0.35 },
      proximity: { type: Number, default: 0.15 },
    },
    vehicleParams: {
      criticalBoulderDiameterM: { type: Number, default: 1.2 },
      maxAcceptableDensityM2: { type: Number, default: 0.015 },
      exclusionRadiusM: { type: Number, default: 15.0 },
    },
    thresholds: {
      safeMaxScore: { type: Number, default: 29 },
      cautionMaxScore: { type: Number, default: 59 },
    },
  },
  cells: [cellSchema],
  safePercentage: { type: Number, default: 100 },
  cautionPercentage: { type: Number, default: 0 },
  unsafePercentage: { type: Number, default: 0 },
  generatedAt: {
    type: Date,
    default: Date.now,
  },
});

export const HazardMap = mongoose.model('HazardMap', hazardMapSchema);
