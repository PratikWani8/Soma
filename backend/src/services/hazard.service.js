/**
 * Lunar Terrain Hazard Classification Service
 * Implements scientific hazard scoring based on boulder dimensions, density, and proximity.
 */
export class HazardService {
  /**
   * Default hazard profiles for Lunar Lander and Rover operations
   */
  static get DEFAULT_PROFILES() {
    return {
      lander: {
        targetVehicle: 'lander',
        weights: { size: 0.50, density: 0.35, proximity: 0.15 },
        vehicleParams: {
          criticalBoulderDiameterM: 1.2,    // Lander leg clearance threshold
          maxAcceptableDensityM2: 0.015,   // Max acceptable boulder density / m²
          exclusionRadiusM: 15.0,          // Footprint safety radius
        },
        thresholds: { safeMaxScore: 29, cautionMaxScore: 59 },
      },
      rover: {
        targetVehicle: 'rover',
        weights: { size: 0.40, density: 0.45, proximity: 0.15 },
        vehicleParams: {
          criticalBoulderDiameterM: 0.45,   // Rover wheel clearance / obstacle height
          maxAcceptableDensityM2: 0.030,   // Traversability obstacle density
          exclusionRadiusM: 5.0,           // Maneuvering buffer
        },
        thresholds: { safeMaxScore: 29, cautionMaxScore: 59 },
      },
    };
  }

  /**
   * Generates or recalculates the terrain hazard grid
   */
  static generateHazardMap({
    imageWidth,
    imageHeight,
    horizontalResolution = null,
    verticalResolution = null,
    detections = [],
    config = {},
  }) {
    const targetVehicle = config.targetVehicle || 'lander';
    const profileDefaults = this.DEFAULT_PROFILES[targetVehicle] || this.DEFAULT_PROFILES.lander;

    const weights = config.weights || profileDefaults.weights;
    const vehicleParams = { ...profileDefaults.vehicleParams, ...(config.vehicleParams || {}) };
    const thresholds = config.thresholds || profileDefaults.thresholds;
    const gridRows = (config.gridSize && config.gridSize[0]) || 20;
    const gridCols = (config.gridSize && config.gridSize[1]) || 20;

    const cellWidth = imageWidth / gridCols;
    const cellHeight = imageHeight / gridRows;

    const hasPhysicalScale = !!(horizontalResolution && verticalResolution);
    const cellGroundAreaM2 = hasPhysicalScale
      ? (cellWidth * horizontalResolution) * (cellHeight * verticalResolution)
      : null;

    // Allocate detections to cells
    const cellBoulders = Array.from({ length: gridRows * gridCols }, () => []);

    detections.forEach((d) => {
      const cx = d.center ? d.center.x : (d.bbox.xMin + d.bbox.xMax) / 2;
      const cy = d.center ? d.center.y : (d.bbox.yMin + d.bbox.yMax) / 2;

      const col = Math.min(gridCols - 1, Math.max(0, Math.floor(cx / cellWidth)));
      const row = Math.min(gridRows - 1, Math.max(0, Math.floor(cy / cellHeight)));
      const idx = row * gridCols + col;
      cellBoulders[idx].push(d);
    });

    const cells = [];
    let safeCount = 0;
    let cautionCount = 0;
    let unsafeCount = 0;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const idx = r * gridCols + c;
        const bouldersInCell = cellBoulders[idx];
        const count = bouldersInCell.length;

        const pixelBounds = {
          xMin: Math.round(c * cellWidth),
          yMin: Math.round(r * cellHeight),
          xMax: Math.round((c + 1) * cellWidth),
          yMax: Math.round((r + 1) * cellHeight),
        };

        let densityM2 = null;
        let densityPixels = (count / (cellWidth * cellHeight)) * 10000; // per 10k px²

        let maxDiamM = 0;
        let sumDiamM = 0;
        let maxDiamPx = 0;
        let totalFootprintM2 = 0;

        bouldersInCell.forEach((b) => {
          const diamM = b.equivalentDiameter || (b.equivalent_diameter_m || 0);
          const diamPx = Math.sqrt((b.widthPixels || b.width_pixels || 10) * (b.heightPixels || b.height_pixels || 10));
          
          if (diamM > maxDiamM) maxDiamM = diamM;
          sumDiamM += diamM;
          if (diamPx > maxDiamPx) maxDiamPx = diamPx;

          if (diamM > 0) {
            // Footprint area approximation: circle pi * r^2
            const rM = diamM / 2;
            totalFootprintM2 += Math.PI * rM * rM;
          }
        });

        const avgDiamM = count > 0 ? sumDiamM / count : 0;

        let sizeRisk = 0;
        let densityRisk = 0;

        if (hasPhysicalScale && cellGroundAreaM2 > 0) {
          densityM2 = count / cellGroundAreaM2;
          sizeRisk = Math.min(1.0, maxDiamM / vehicleParams.criticalBoulderDiameterM);
          densityRisk = Math.min(1.0, densityM2 / vehicleParams.maxAcceptableDensityM2);
        } else {
          // Pixel scale normalized risk
          const criticalDiamPx = 40; // baseline heuristic
          sizeRisk = Math.min(1.0, maxDiamPx / criticalDiamPx);
          densityRisk = Math.min(1.0, count / 8); // more than 8 boulders in cell is dense
        }

        // Proximity risk: check neighbor densities (cells around this cell)
        let neighborBoulders = 0;
        let neighborsCounted = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) {
              neighborBoulders += cellBoulders[nr * gridCols + nc].length;
              neighborsCounted++;
            }
          }
        }
        const avgNeighborCount = neighborsCounted > 0 ? neighborBoulders / neighborsCounted : 0;
        const proximityRisk = Math.min(1.0, avgNeighborCount / 6);

        // Calculate unified hazard score (0 to 100)
        const combinedRisk = (
          weights.size * sizeRisk +
          weights.density * densityRisk +
          weights.proximity * proximityRisk
        );

        const hazardScore = Math.min(100, Math.max(0, Math.round(combinedRisk * 100)));

        let classification = 'SAFE';
        if (hazardScore > thresholds.cautionMaxScore) {
          classification = 'UNSAFE';
          unsafeCount++;
        } else if (hazardScore > thresholds.safeMaxScore) {
          classification = 'CAUTION';
          cautionCount++;
        } else {
          classification = 'SAFE';
          safeCount++;
        }

        cells.push({
          cellIndex: idx,
          row: r,
          col: c,
          pixelBounds,
          boulderCount: count,
          densityM2: densityM2 ? parseFloat(densityM2.toFixed(5)) : null,
          densityPixels: parseFloat(densityPixels.toFixed(3)),
          maxDiameterMeters: maxDiamM > 0 ? parseFloat(maxDiamM.toFixed(2)) : null,
          avgDiameterMeters: avgDiamM > 0 ? parseFloat(avgDiamM.toFixed(2)) : null,
          maxDiameterPixels: Math.round(maxDiamPx),
          totalFootprintAreaM2: totalFootprintM2 > 0 ? parseFloat(totalFootprintM2.toFixed(2)) : null,
          sizeRisk: parseFloat(sizeRisk.toFixed(3)),
          densityRisk: parseFloat(densityRisk.toFixed(3)),
          proximityRisk: parseFloat(proximityRisk.toFixed(3)),
          hazardScore,
          classification,
        });
      }
    }

    const totalCells = gridRows * gridCols;
    const safePercentage = parseFloat(((safeCount / totalCells) * 100).toFixed(1));
    const cautionPercentage = parseFloat(((cautionCount / totalCells) * 100).toFixed(1));
    const unsafePercentage = parseFloat(((unsafeCount / totalCells) * 100).toFixed(1));

    // Update individual detections hazard category
    const classifiedDetections = detections.map((b) => {
      const cx = b.center ? b.center.x : (b.bbox.xMin + b.bbox.xMax) / 2;
      const cy = b.center ? b.center.y : (b.bbox.yMin + b.bbox.yMax) / 2;
      const col = Math.min(gridCols - 1, Math.max(0, Math.floor(cx / cellWidth)));
      const row = Math.min(gridRows - 1, Math.max(0, Math.floor(cy / cellHeight)));
      const cell = cells[row * gridCols + col];

      let boulderHazard = 'SAFE';
      const diam = b.equivalentDiameter || b.equivalent_diameter_m;
      if (hasPhysicalScale && diam) {
        if (diam >= vehicleParams.criticalBoulderDiameterM) {
          boulderHazard = 'UNSAFE';
        } else if (diam >= vehicleParams.criticalBoulderDiameterM * 0.5) {
          boulderHazard = 'CAUTION';
        } else if (cell.classification === 'UNSAFE') {
          boulderHazard = 'CAUTION';
        }
      } else {
        const diamPx = Math.sqrt((b.widthPixels || b.width_pixels || 10) * (b.heightPixels || b.height_pixels || 10));
        if (diamPx >= 35) {
          boulderHazard = 'UNSAFE';
        } else if (diamPx >= 18) {
          boulderHazard = 'CAUTION';
        }
      }

      return {
        ...b,
        hazardCategory: boulderHazard,
        localTerrainClassification: cell ? cell.classification : 'SAFE',
        hazardContribution: cell ? cell.hazardScore : 0,
      };
    });

    return {
      gridSize: { rows: gridRows, cols: gridCols },
      hazardConfiguration: {
        targetVehicle,
        weights,
        vehicleParams,
        thresholds,
      },
      cells,
      safePercentage,
      cautionPercentage,
      unsafePercentage,
      classifiedDetections,
    };
  }
}
