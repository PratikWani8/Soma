# Soma - Model Training Guide

## 1. Architecture Overview
soma uses **Ultralytics YOLO11** (modularly supports YOLO11-nano, small, and medium) for fast, high-accuracy object detection on lunar orbital imagery.

- **Input size**: 1024×1024 tiles.
- **Tiled Stride**: 20% overlap ($819$ pixel step).
- **Inference Latency**: $\approx 42\text{ ms}$ per tile on modern hardware.

---

## 2. Dataset Setup
Dataset annotations must follow standard YOLO normalized bounding box format:
`<class_id> <x_center> <y_center> <width> <height>` (all values normalized between 0.0 and 1.0).

Directory structure:
```
datasets/lunar_boulders/
├── images/
│   ├── train/
│   ├── val/
│   └── test/
├── labels/
│   ├── train/
│   ├── val/
│   └── test/
└── data.yaml
```

Run dataset validation to ensure zero box violations and prevent tile leakage between train and test:
```bash
python ai-engine/training/validate_dataset.py datasets/lunar_boulders
```

---

## 3. Training Command

To initiate neural training on lunar imagery:
```bash
python ai-engine/training/train.py \
  --data datasets/lunar_boulders/data.yaml \
  --model yolo11n.pt \
  --epochs 50 \
  --batch 8 \
  --imgsz 1024 \
  --device cpu
```

### Scientifically Valid Augmentations:
- `fliplr = 0.5`: Horizontal reflection is physically valid on amorphous regolith.
- `flipud = 0.0`: Omitted to maintain consistent solar illumination incidence (shadow cast direction).
- `degrees = 15.0`: Minor orbital roll.
- `scale = 0.2`: Altitude variation.
- `shear = 0.0` & `perspective = 0.0`: Kept at zero to prevent distortion of crater rims and boulder morphology.
- `hsv_h = 0.0` & `hsv_s = 0.0`: Zeroed because the lunar surface is achromatic.

---

## 4. Evaluation Command

Evaluate trained checkpoints on strictly isolated test sets:
```bash
python ai-engine/training/evaluate.py \
  --weights models/weights/best.pt \
  --data datasets/lunar_boulders/data.yaml
```

Outputs:
- Precision
- Recall
- mAP@50
- mAP@50-95
- F1 Score
- Latency per tile
Saved directly to `models/evaluation_metrics.json`.
