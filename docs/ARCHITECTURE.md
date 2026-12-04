# soma — System Architecture

## 1. System Overview

**soma** is an automated computer vision and GIS platform designed to detect boulders on high-resolution lunar orbital imagery (such as NASA Lunar Reconnaissance Orbiter Camera Narrow Angle Camera — LROC NAC), calculate their physical dimensions, analyze their spatial density, and generate terrain hazard maps for lunar landers and rovers.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          soma WORKSTATION UI                          │
│               React 18 + Vite + TypeScript + Tailwind CSS              │
│       Canvas-based Image Coordinate Viewer + Morphometric Analytics    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST & Static Image Stream
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        MISSION BACKEND SERVICE                         │
│                           Node.js + Express                            │
│  - Analysis Orchestrator & Job Worker                                  │
│  - Dimension Calibration & Ground Sampling Distance (GSD)              │
│  - 20x20 Hazard Matrix Engine (Lander / Rover Profiles)                │
│  - CSV & JSON Mission Exporter                                         │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │ Mongoose                        │ HTTP (Multipart)
                   ▼                                 ▼
┌───────────────────────────────────┐ ┌──────────────────────────────────┐
│             DATABASE              │ │         AI MICROSERVICE          │
│        MongoDB Atlas / Local      │ │          Python FastAPI          │
│ - Analyses & Configuration        │ │ - Modular YOLO11 Architecture    │
│ - Detections & Bounding Boxes     │ │ - High-Res Tiling (1024x1024)    │
│ - Hazard Maps (400-cell grid)     │ │ - Global Cross-Seam NMS          │
│ - Model Evaluation Benchmarks     │ │ - Contrast Enhancement (CLAHE)   │
└───────────────────────────────────┘ └──────────────────────────────────┘
```

## 2. Component Subsystems

### A. Frontend Workstation (`frontend/`)
- **Technology**: React 18, Vite, TypeScript, Tailwind CSS, Zustand, Recharts, Lucide React.
- **Visual Identity**: NASA Mission Control + Planetary Science Laboratory + Professional GIS Software. Monospace metrics, dark low-fatigue slate `#101310`, `#181C18`, `#202520`, thin `#343B34` borders.
- **Canvas-based Interactive Terrain Viewer**:
  - Image-coordinate affine transformations (zoom centered on mouse, pan drag).
  - Synchronized bounding box overlays with confidence labels.
  - Transparent hazard heatmaps (SAFE `#55A878`, CAUTION `#D7A94E`, UNSAFE `#D96A5D`).
  - Interactive boulder selection by canvas click or detection table click.

### B. Mission Backend (`backend/`)
- **Technology**: Node.js, Express, Mongoose, Zod, Multer.
- **Asynchronous Analysis Worker**: Background worker pipeline prevents long-running tiled inference from blocking HTTP connections.
- **Physical Dimension Conversion**: Converts pixel width and height into calibrated meters using horizontal and vertical Ground Sampling Distance (GSD).
- **Hazard Classification Engine**: Computes spatial densities, obstacle clearance violations, and proximity gradients across a 20×20 grid. Supports instantaneous threshold re-calculation without re-running object detection.

### C. AI Detection Engine (`ai-engine/`)
- **Technology**: Python 3, FastAPI, PyTorch, Ultralytics YOLO11, OpenCV, NumPy, Pillow.
- **High-Resolution Tiling Engine**:
  - Divides massive orbital images into overlapping 1024×1024 tiles with 20% overlap.
  - Translates local tile bounding boxes to global image coordinates.
  - Merges duplicate boundary detections using Non-Maximum Suppression (IoU $\ge$ 0.45).
- **Regolith Preprocessing**: Contrast Limited Adaptive Histogram Equalization (CLAHE) to reveal subtle boulder rims and shadow casts on low-albedo lunar regolith.
