import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(['researcher', 'engineer', 'mission_planner', 'viewer']).default('researcher'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const analysisConfigSchema = z.object({
  missionId: z.string().min(1).default('ARTEMIS-LROC'),
  horizontalResolution: z.coerce.number().positive().optional().nullable(),
  verticalResolution: z.coerce.number().positive().optional().nullable(),
  resolutionSource: z.enum(['user_supplied', 'extracted_metadata', 'unavailable']).default('unavailable'),
  minConfidence: z.coerce.number().min(0.01).max(1.0).default(0.25),
  tileSize: z.coerce.number().int().min(256).max(4096).default(1024),
  overlapPercentage: z.coerce.number().min(0).max(50).default(20),
  targetVehicle: z.enum(['lander', 'rover', 'custom']).default('lander'),
});

export const hazardConfigSchema = z.object({
  targetVehicle: z.enum(['lander', 'rover', 'custom']),
  gridSize: z.array(z.number().int().positive()).length(2).default([20, 20]),
  safeMaxScore: z.number().min(0).max(100).default(29),
  cautionMaxScore: z.number().min(0).max(100).default(59),
  weights: z.object({
    size: z.number().min(0).max(1),
    density: z.number().min(0).max(1),
    proximity: z.number().min(0).max(1),
  }).refine((data) => Math.abs((data.size + data.density + data.proximity) - 1.0) < 0.01, {
    message: 'Weights must sum to 1.0',
  }),
  vehicleParams: z.object({
    criticalBoulderDiameterM: z.number().positive().default(1.2),
    maxAcceptableDensityM2: z.number().positive().default(0.015),
    exclusionRadiusM: z.number().positive().default(15.0),
  }),
});
