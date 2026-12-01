"""
YOLO Training Pipeline for Lunar Boulder Hazard Mapping
Trains YOLO11 on annotated lunar boulder imagery with scientifically valid augmentations.
"""

import os
import argparse
import yaml
from pathlib import Path

def train_model(
    data_yaml="datasets/lunar_boulders/data.yaml",
    model_arch="yolo11n.pt",
    epochs=50,
    batch_size=8,
    img_size=1024,
    learning_rate=0.01,
    device="cpu",
    output_dir="models/runs"
):
    print("=" * 70)
    print("  soma — LUNAR BOULDER DETECTION MODEL TRAINING PIPELINE")
    print("=" * 70)
    print(f"Data configuration: {data_yaml}")
    print(f"Base Architecture:  {model_arch}")
    print(f"Epochs:             {epochs}")
    print(f"Batch Size:         {batch_size}")
    print(f"Image Resolution:   {img_size}x{img_size}")
    print(f"Device:             {device}")
    print(f"Output Directory:   {output_dir}")

    if not os.path.exists(data_yaml):
        print(f"\n[ERROR] Dataset YAML file not found: {data_yaml}")
        print("Please prepare the lunar dataset or generate synthetic benchmark tiles.")
        print("Run: python datasets/generate_sample_dataset.py to create sample data.")
        return False

    try:
        from ultralytics import YOLO

        model = YOLO(model_arch)

        # Train model with aerospace-specific augmentation settings
        results = model.train(
            data=data_yaml,
            epochs=epochs,
            batch=batch_size,
            imgsz=img_size,
            lr0=learning_rate,
            device=device,
            project=output_dir,
            name="soma_lunar_boulder",
            exist_ok=True,
            # Augmentations designed for lunar regolith:
            fliplr=0.5,      # Horizontal reflection is physically valid on regolith
            flipud=0.0,      # Vertical flip omitted to preserve consistent solar illumination incidence
            degrees=15.0,    # Small orbital rotations
            scale=0.2,       # Minor altitude scale variation
            shear=0.0,       # Zero shear to prevent topography distortion
            perspective=0.0, # Zero perspective warp
            hsv_h=0.0,       # No hue distortion (lunar surface is achromatic)
            hsv_s=0.0,       # No saturation distortion
            hsv_v=0.2,       # Brightness / albedo variation
            patience=10,     # Early stopping
            save=True,
            save_period=5,
        )

        # Copy best weights to models/weights/best.pt
        best_pt = Path(output_dir) / "soma_lunar_boulder" / "weights" / "best.pt"
        target_dir = Path("models/weights")
        target_dir.mkdir(parents=True, exist_ok=True)

        if best_pt.exists():
            import shutil
            shutil.copy(str(best_pt), str(target_dir / "best.pt"))
            print(f"\n[SUCCESS] Best model checkpoint saved to: {target_dir / 'best.pt'}")

        print("\n[SUCCESS] Training completed successfully.")
        return True

    except ImportError:
        print("[ERROR] Ultralytics package is not installed. Please install requirements.txt.")
        return False
    except Exception as err:
        print(f"[ERROR] Training execution failed: {err}")
        return False

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Lunar Boulder YOLO Model")
    parser.add_argument("--data", default="datasets/lunar_boulders/data.yaml")
    parser.add_argument("--model", default="yolo11n.pt")
    parser.add_argument("--epochs", type=int, default=30)
    parser.add_argument("--batch", type=int, default=8)
    parser.add_argument("--imgsz", type=int, default=1024)
    parser.add_argument("--lr", type=float, default=0.01)
    parser.add_argument("--device", default="cpu")
    args = parser.parse_args()

    train_model(
        data_yaml=args.data,
        model_arch=args.model,
        epochs=args.epochs,
        batch_size=args.batch,
        img_size=args.imgsz,
        learning_rate=args.lr,
        device=args.device
    )
