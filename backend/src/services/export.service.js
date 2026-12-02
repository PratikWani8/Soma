export class ExportService {
  /**
   * Generates formatted CSV for detections
   */
  static generateDetectionsCsv(analysis, detections) {
    const headers = [
      'Detection ID',
      'Confidence',
      'Center X (px)',
      'Center Y (px)',
      'BBox XMin',
      'BBox YMin',
      'BBox XMax',
      'BBox YMax',
      'Width (px)',
      'Height (px)',
      'Physical Width (m)',
      'Physical Height (m)',
      'Equivalent Diameter (m)',
      'Hazard Category',
      'Local Cell Classification'
    ];

    const rows = detections.map((d) => [
      d.detectionId,
      d.confidence.toFixed(4),
      d.center.x,
      d.center.y,
      d.bbox.xMin,
      d.bbox.yMin,
      d.bbox.xMax,
      d.bbox.yMax,
      d.widthPixels,
      d.heightPixels,
      d.physicalWidth !== null ? d.physicalWidth.toFixed(3) : 'N/A',
      d.physicalHeight !== null ? d.physicalHeight.toFixed(3) : 'N/A',
      d.equivalentDiameter !== null ? d.equivalentDiameter.toFixed(3) : 'N/A',
      d.hazardCategory,
      d.localTerrainClassification || 'SAFE'
    ]);

    const csvContent = [
      `# soma LUNAR BOULDER HAZARD MAPPER — MISSION EXPORT`,
      `# Mission ID: ${analysis.missionId}`,
      `# Target Image: ${analysis.imageName}`,
      `# Ground Sampling Distance (H / V): ${analysis.horizontalResolution || 'N/A'} m/px / ${analysis.verticalResolution || 'N/A'} m/px`,
      `# Export Timestamp: ${new Date().toISOString()}`,
      `# Total Detections: ${detections.length}`,
      headers.join(','),
      ...rows.map((r) => r.join(','))
    ].join('\r\n');

    return csvContent;
  }

  /**
   * Generates structured JSON export
   */
  static generateAnalysisJson(analysis, detections, hazardMap) {
    return {
      system: 'soma Lunar Boulder Hazard Mapper',
      version: '1.0.0',
      exportTimestamp: new Date().toISOString(),
      mission: {
        analysisId: analysis._id,
        missionId: analysis.missionId,
        imageName: analysis.imageName,
        dimensions: {
          widthPixels: analysis.imageWidth,
          heightPixels: analysis.imageHeight,
        },
        groundSamplingDistance: {
          horizontalMetersPerPixel: analysis.horizontalResolution,
          verticalMetersPerPixel: analysis.verticalResolution,
          source: analysis.resolutionSource,
        },
        status: analysis.status,
        processingTimeMs: analysis.processingTime,
        createdAt: analysis.createdAt,
      },
      summaryStatistics: analysis.summaryStats,
      hazardMap: hazardMap ? {
        gridSize: hazardMap.gridSize,
        configuration: hazardMap.hazardConfiguration,
        percentages: {
          safe: hazardMap.safePercentage,
          caution: hazardMap.cautionPercentage,
          unsafe: hazardMap.unsafePercentage,
        },
        cells: hazardMap.cells,
      } : null,
      detectionsCount: detections.length,
      detections: detections.map((d) => ({
        detectionId: d.detectionId,
        confidence: d.confidence,
        bbox: d.bbox,
        center: d.center,
        dimensions: {
          pixelWidth: d.widthPixels,
          pixelHeight: d.heightPixels,
          physicalWidthMeters: d.physicalWidth,
          physicalHeightMeters: d.physicalHeight,
          equivalentDiameterMeters: d.equivalentDiameter,
        },
        hazardCategory: d.hazardCategory,
        localTerrainClassification: d.localTerrainClassification,
      })),
    };
  }
}
