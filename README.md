# Soma - LUNAR BOULDER HAZARD MAPPER

<p align="center">
<img src="./assets/image.png" alt="Soma Picture" width="700" height="250">
</p>

[![Architecture](https://img.shields.io/badge/AI-YOLO11_Lunar-brightgreen.svg)]()
[![System](https://img.shields.io/badge/Aesthetic-NASA_Mission_Control-darkgreen.svg)]()
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

> **"Mapping Lunar Terrain. Identifying Landing Risks."**  
> A scientific computer vision and GIS workstation designed to detect boulders on high-resolution lunar orbital images, calculate physical dimensions in calibrated meters, analyze spatial obstacle densities, and generate terrain hazard maps for lunar landers and rovers.

---

## 🛰️ 1. Project Overview

Lunar landing sites present hazardous terrain features including meter-scale boulders, impact crater rims, and steep regolith slopes. **soma** provides an automated, scientifically calibrated inspection pipeline:

1. **High-Resolution Lunar Ingestion**: Uploads multi-gigapixel orbital imagery (PNG, JPG, TIFF).
2. **Tiled Neural Inference**: Overlapping 1024×1024 tiled inference with 20% overlap and global non-maximum suppression (NMS) to detect small boulders without lossy compression.
3. **Calibrated Physical Sizing**: Calculates bounding-box derived equivalent diameters ($D_{eq} = \sqrt{W \times H}$) using horizontal and vertical Ground Sampling Distance (GSD, meters/pixel).
4. **Spatial Density & Hazard Mapping**: Partitions terrain into a 20×20 grid ($400$ cells) and computes multi-criteria hazard scores ($0$ to $100$) for Lander, Rover, and Custom exploration profiles.
5. **Interactive Scientific Viewer**: Canvas-based viewer with real image coordinate transformations, smooth pan/zoom, coordinate HUD (pixel & ground meters), and click-to-select boulder telemetry.
6. **Data Exports**: Instant export of detections to CSV and complete mission datasets to JSON.

---

## 🎨 2. Visual Identity & Aesthetic

The interface is modeled after **NASA Mission Control + Planetary Science Laboratory + Professional GIS Workstations**:
- **Palette**: Dark low-fatigue slate (`#101310` main background, `#181C18` secondary, `#202520` panels, `#343B34` thin borders).
- **Hazard Accents**: Safe (`#55A878`), Caution (`#D7A94E`), Unsafe (`#D96A5D`), Selection (`#A8B7CF`), Scientific Accent (`#B7C99A`).
- **Typography**: Inter for interface elements; IBM Plex Mono for coordinates, dimensions, and telemetry IDs.

---

## 🛠️ 3. Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Zustand, Recharts, Lucide React, HTML5 Canvas.
- **Backend**: Node.js, Express, MongoDB, Mongoose, Zod, Multer.
- **AI/ML Microservice**: Python 3, FastAPI, PyTorch, Ultralytics YOLO11, OpenCV, NumPy, Pillow.
- **Database**: MongoDB (Atlas or local instance; automatic embedded fallback included).

---

## 📂 4. Project Directory Structure

```
soma/
├── frontend/                     # React + Vite + TypeScript UI
│   ├── public/samples/           # Pre-calibrated lunar test imagery
│   └── src/
│       ├── components/
│       │   ├── layout/           # Navbar, Sidebar, WorkstationLayout
│       │   ├── viewer/           # Canvas TerrainViewer, Toolbar, BoulderDetailsPanel
│       │   ├── hazard/           # HazardProfileSelector (Lander/Rover/Custom)
│       │   ├── detections/       # DetectionsTable (Search, sort, filter, export)
│       │   └── charts/           # TerrainAnalyticsCharts (Size & confidence histograms)
│       ├── pages/                # Workstation, NewAnalysis, HazardMaps, History, etc.
│       ├── store/                # Zustand state manager
│       └── services/api.ts       # Axios client
│
├── backend/                      # Node.js + Express API & Processing Server
│   ├── src/
│   │   ├── config/               # Database connection & Environment
│   │   ├── controllers/          # Analysis, Detection, Hazard, Model controllers
│   │   ├── models/               # User, Analysis, Detection, HazardMap, ModelMetrics
│   │   ├── services/             # AI gateway, Hazard engine, Export service
│   │   └── workers/              # Asynchronous analysis job worker
│   └── uploads/                  # Uploaded lunar imagery
│
├── ai-engine/                    # Python AI Microservice
│   ├── app/main.py               # FastAPI microservice (:8000)
│   ├── inference/                # Tiling engine, Boulder detector, NMS
│   ├── preprocessing/            # CLAHE contrast enhancement & sizing
│   ├── training/                 # train.py, evaluate.py, validate_dataset.py
│   └── datasets/                 # Synthetic generator & LROC benchmark tools
│
├── docs/                         # Architecture, API, Training, and Hazard guides
├── test-images/                  # Calibrated LROC NAC sample test imagery
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🚀 5. Quickstart & Installation

### Prerequisites
- Node.js v18+ & npm
- Python 3.10+
- MongoDB (running locally on port 27017 or MongoDB Atlas connection string)

### Step 1: Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install AI engine dependencies
cd ../ai-engine
pip install -r requirements.txt
```

### Step 2: Configure Environment Variables
- `backend/.env`:
  ```env
  PORT=5000
  MONGODB_URI=mongodb://127.0.0.1:27017/soma
  AI_SERVICE_URL=http://127.0.0.1:8000
  JWT_SECRET=soma-planetary-science-jwt-secret-key-development-2026
  ```
- `frontend/.env`:
  ```env
  VITE_API_BASE_URL=http://localhost:5000/api
  ```

---

## 🖥️ 6. Running the System

Start the three services in separate terminals:

### Terminal 1: AI Microservice
```bash
cd ai-engine
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*Health endpoint: `http://localhost:8000/health`*

### Terminal 2: Mission Backend
```bash
cd backend
npm run dev
```
*API health endpoint: `http://localhost:5000/api/health`*

### Terminal 3: Workstation Frontend
```bash
cd frontend
npm run dev
```
*Open your browser at `http://localhost:5173`*

---

## 🧪 7. Automated Testing & Verification

Run the end-to-end mission verification test:
```bash
cd backend
node tests/e2e.test.js
```
Runs:
- Database connectivity check
- Calibrated image ingestion
- Asynchronous analysis job pipeline
- Physical size verification
- 20×20 hazard matrix generation
- Dynamic Rover profile recalculation
- CSV and JSON mission export generation

---

## 📊 8. Scientific Hazard Classification Profiles

| Profile | Target Architecture | Critical Boulder Size | Max Acceptable Density | Exclusion Radius |
| :--- | :--- | :--- | :--- | :--- |
| **Lander** | Legged landing gear | $1.20\text{ m}$ | $0.015\text{ boulders/m}^2$ | $15.0\text{ m}$ |
| **Rover** | Wheel obstacle limit | $0.45\text{ m}$ | $0.030\text{ boulders/m}^2$ | $5.0\text{ m}$ |
| **Custom** | Configurable | User-defined | User-defined | User-defined |

**Hazard Scoring Equation**:
$$\text{Hazard\_Score} = 100 \times \left( w_{\text{size}} R_{\text{size}} + w_{\text{density}} R_{\text{density}} + w_{\text{proximity}} R_{\text{proximity}} \right)$$

Thresholds:
- **0–29**: SAFE (`#55A878`)
- **30–59**: CAUTION (`#D7A94E`)
- **60–100**: UNSAFE (`#D96A5D`)

---

## 📄 9. Documentation Directory
- [System Architecture](docs/ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Scientific Hazard Methodology](docs/HAZARD_METHODOLOGY.md)
- [Model Training Guide](docs/MODEL_TRAINING.md)
- [Dataset Preparation Guide](docs/DATASET_GUIDE.md)

---

## ⚖️ 10. Engineering Notice & Scientific Disclaimer
All hazard classifications, equivalent diameters, and terrain risk scores generated by soma are preliminary automated engineering assessments intended for landing-site selection and mission simulation. They do not constitute human-rated flight clearance certification.
