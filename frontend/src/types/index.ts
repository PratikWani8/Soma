export type HazardClassification = 'SAFE' | 'CAUTION' | 'UNSAFE';

export interface BoundingBox {
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface Detection {
  _id?: string;
  detectionId: string;
  confidence: number;
  bbox: BoundingBox;
  center: {
    x: number;
    y: number;
  };
  widthPixels: number;
  heightPixels: number;
  physicalWidth: number | null; // meters
  physicalHeight: number | null; // meters
  equivalentDiameter: number | null; // meters
  hazardCategory: HazardClassification;
  hazardContribution?: number;
  localTerrainClassification?: HazardClassification;
  createdAt?: string;
}

export interface HazardCell {
  cellIndex: number;
  row: number;
  col: number;
  pixelBounds: BoundingBox;
  boulderCount: number;
  densityM2: number | null;
  densityPixels: number;
  maxDiameterMeters: number | null;
  avgDiameterMeters: number | null;
  maxDiameterPixels: number;
  totalFootprintAreaM2: number | null;
  sizeRisk: number;
  densityRisk: number;
  proximityRisk: number;
  hazardScore: number;
  classification: HazardClassification;
}

export interface HazardWeights {
  size: number;
  density: number;
  proximity: number;
}

export interface HazardVehicleParams {
  criticalBoulderDiameterM: number;
  maxAcceptableDensityM2: number;
  exclusionRadiusM: number;
}

export interface HazardThresholds {
  safeMaxScore: number;
  cautionMaxScore: number;
}

export interface HazardConfiguration {
  targetVehicle: 'lander' | 'rover' | 'custom';
  weights: HazardWeights;
  vehicleParams: HazardVehicleParams;
  thresholds: HazardThresholds;
}

export interface HazardMapData {
  _id?: string;
  analysisId: string;
  gridSize: {
    rows: number;
    cols: number;
  };
  hazardConfiguration: HazardConfiguration;
  cells: HazardCell[];
  safePercentage: number;
  cautionPercentage: number;
  unsafePercentage: number;
  generatedAt: string;
}

export interface SummaryStats {
  averageConfidence: number;
  maxDiameterMeters: number | null;
  avgDiameterMeters: number | null;
  safePercentage: number;
  cautionPercentage: number;
  unsafePercentage: number;
  densityBouldersPerSqM?: number | null;
}

export type AnalysisStatus = 
  | 'QUEUED'
  | 'UPLOADING'
  | 'PREPROCESSING'
  | 'DETECTING'
  | 'CALCULATING_HAZARDS'
  | 'COMPLETED'
  | 'FAILED';

export interface AnalysisRecord {
  _id: string;
  missionId: string;
  imageName: string;
  originalImagePath: string;
  processedImagePath?: string | null;
  imageWidth: number;
  imageHeight: number;
  horizontalResolution: number | null; // meters / pixel
  verticalResolution: number | null; // meters / pixel
  resolutionSource: 'user_supplied' | 'extracted_metadata' | 'unavailable';
  status: AnalysisStatus;
  statusMessage: string;
  totalDetections: number;
  processingTime: number; // ms
  configuration: {
    minConfidence: number;
    tileSize: number;
    overlapPercentage: number;
    targetVehicle: 'lander' | 'rover' | 'custom';
  };
  summaryStats: SummaryStats;
  createdAt: string;
  updatedAt: string;
}

export interface ModelMetricsData {
  modelName: string;
  modelVersion: string;
  architecture: string;
  status: string;
  trainingDataset: string;
  trainingImages: number;
  validationImages: number;
  testImages: number;
  precision: number;
  recall: number;
  f1Score: number;
  map50: number;
  map50_95: number;
  inferenceTimeMs: number;
  confusionMatrix: {
    tp: number;
    fp: number;
    fn: number;
  };
  trainingHistory: Array<{
    epoch: number;
    trainLoss: number;
    valLoss: number;
    map50: number;
    precision: number;
    recall: number;
  }>;
  evaluatedAt: string;
}
