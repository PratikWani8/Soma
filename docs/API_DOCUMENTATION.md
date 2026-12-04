# soma — API Documentation

Base URL: `http://localhost:5000/api`

## 1. System Health
### `GET /health`
Returns system status and operational mode.
```json
{
  "success": true,
  "message": "Mission Control Backend Operational",
  "data": {
    "status": "ONLINE",
    "service": "soma Lunar Hazard Mapper API",
    "version": "1.0.0",
    "environment": "development"
  }
}
```

---

## 2. Analysis Endpoints

### `POST /analysis/upload`
Uploads lunar image and queues analysis job.
- **Content-Type**: `multipart/form-data`
- **Fields**:
  - `image` (file, required): PNG, JPG, JPEG, TIFF
  - `missionId` (string): e.g. `ARTEMIS-LROC-NAC`
  - `horizontalResolution` (float): meters/pixel
  - `verticalResolution` (float): meters/pixel
  - `minConfidence` (float): 0.01 to 1.0 (default 0.25)
  - `tileSize` (int): default 1024
  - `overlapPercentage` (float): default 20
  - `targetVehicle` (string): `lander` | `rover` | `custom`

### `GET /analysis/:id`
Retrieves analysis metadata and summary statistics.

### `GET /analysis/:id/image`
Streams raw original image binary.

### `GET /analysis`
Lists historical analyses with pagination and query filters:
- `missionId` (string, optional)
- `page` (int, default 1)
- `limit` (int, default 20)

### `DELETE /analysis/:id`
Deletes analysis record, bounding boxes, hazard map, and image files.

---

## 3. Detections Endpoints

### `GET /analysis/:id/detections`
Retrieves detected boulders for an analysis:
- `minConfidence` (float, optional)
- `hazardCategory` (string: `SAFE` | `CAUTION` | `UNSAFE`)
- `search` (string, optional)
- `sort` (`confidence` | `equivalentDiameter` | `widthPixels`)
- `order` (`asc` | `desc`)
- `page` (int), `limit` (int)

### `GET /analysis/:id/detections/:detectionId`
Retrieves detailed morphometrics for a specific boulder.

---

## 4. Hazard Classification Endpoints

### `GET /analysis/:id/hazard-map`
Returns 20×20 hazard cell grid and safety percentages.

### `POST /analysis/:id/hazard/recalculate`
Instantaneously recalculates hazard scores with updated thresholds without re-running object detection:
```json
{
  "targetVehicle": "rover",
  "gridSize": [20, 20],
  "safeMaxScore": 29,
  "cautionMaxScore": 59,
  "weights": { "size": 0.40, "density": 0.45, "proximity": 0.15 },
  "vehicleParams": {
    "criticalBoulderDiameterM": 0.45,
    "maxAcceptableDensityM2": 0.030,
    "exclusionRadiusM": 5.0
  }
}
```

---

## 5. Export Endpoints

### `GET /analysis/:id/export/csv`
Downloads CSV containing boulder IDs, confidence, pixel bounds, physical dimensions, and hazard categories.

### `GET /analysis/:id/export/json`
Downloads complete mission JSON export.

---

## 6. AI Engine Endpoints (Internal FastAPI `:8000`)
- `GET /health`: Model status & device check.
- `GET /model-info`: Neural architecture, version, benchmark metrics.
- `POST /predict`: Multipart tiled boulder inference.
