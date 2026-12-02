import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  missionId: {
    type: String,
    required: true,
    trim: true,
    default: 'ARTEMIS-LROC',
    index: true,
  },
  imageName: {
    type: String,
    required: true,
  },
  originalImagePath: {
    type: String,
    required: true,
  },
  processedImagePath: {
    type: String,
    default: null,
  },
  imageWidth: {
    type: Number,
    default: 0,
  },
  imageHeight: {
    type: Number,
    default: 0,
  },
  horizontalResolution: {
    type: Number, // meters / pixel
    default: null,
  },
  verticalResolution: {
    type: Number, // meters / pixel
    default: null,
  },
  resolutionSource: {
    type: String,
    enum: ['user_supplied', 'extracted_metadata', 'unavailable'],
    default: 'unavailable',
  },
  status: {
    type: String,
    enum: [
      'QUEUED',
      'UPLOADING',
      'PREPROCESSING',
      'DETECTING',
      'CALCULATING_HAZARDS',
      'COMPLETED',
      'FAILED'
    ],
    default: 'QUEUED',
    index: true,
  },
  statusMessage: {
    type: String,
    default: 'Analysis queued for processing.',
  },
  totalDetections: {
    type: Number,
    default: 0,
  },
  processingTime: {
    type: Number, // milliseconds
    default: 0,
  },
  configuration: {
    minConfidence: { type: Number, default: 0.25 },
    tileSize: { type: Number, default: 1024 },
    overlapPercentage: { type: Number, default: 20 },
    targetVehicle: { type: String, default: 'lander' },
  },
  summaryStats: {
    averageConfidence: { type: Number, default: 0 },
    maxDiameterMeters: { type: Number, default: null },
    avgDiameterMeters: { type: Number, default: null },
    safePercentage: { type: Number, default: 0 },
    cautionPercentage: { type: Number, default: 0 },
    unsafePercentage: { type: Number, default: 0 },
    densityBouldersPerSqM: { type: Number, default: null },
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

analysisSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export const Analysis = mongoose.model('Analysis', analysisSchema);
