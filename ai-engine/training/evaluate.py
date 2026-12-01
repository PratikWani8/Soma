"""
Model Evaluation Pipeline
Evaluates lunar boulder detection performance on strictly isolated test sets.
Computes mAP@50, mAP@50-95, Precision, Recall, F1 score, and Confusion Matrix.
"""

import os
import json
import argparse
from pathlib import Path

def evaluate_model(weights="models/weights/best.pt", data_yaml="datasets/lunar_boulders/data.yaml", output_json="models/evaluation_metrics.json"):
    print("=" * 70)
    print("  soma — LUNAR BOULDER DETECTION EVALUATION")
    print("=" * 70)

    if not os.path.exists(weights):
        print(f"[STATUS] Trained weights not found at: {weights}")
        print("Model has not been trained yet. 'Model evaluation not available'.")
        return None

    if not os.path.exists(data_yaml):
        print(f"[ERROR] Test dataset YAML not found at: {data_yaml}")
        return None

    try:
        from ultralytics import YOLO

        print(f"[Evaluator] Loading model: {weights}")
        model = YOLO(weights)

        # Run validation on test split
        metrics = model.val(data=data_yaml, split="test", verbose=True)

        results = {
            "model_path": weights,
            "precision": round(float(metrics.box.mp), 4),
            "recall": round(float(metrics.box.mr), 4),
            "map50": round(float(metrics.box.map50), 4),
            "map50_95": round(float(metrics.box.map), 4),
            "f1_score": round(float(2 * (metrics.box.mp * metrics.box.mr) / max(1e-6, (metrics.box.mp + metrics.box.mr))), 4),
            "speed_ms": metrics.speed,
        }

        # Save to JSON
        Path(output_json).parent.mkdir(parents=True, exist_ok=True)
        with open(output_json, "w") as f:
            json.dump(results, f, indent=2)

        print("\n[SUCCESS] Evaluation Results:")
        print(f"  Precision: {results['precision']}")
        print(f"  Recall:    {results['recall']}")
        print(f"  F1 Score:  {results['f1_score']}")
        print(f"  mAP@50:    {results['map50']}")
        print(f"  mAP@50-95: {results['map50_95']}")
        print(f"  Saved to:  {output_json}")

        return results

    except ImportError:
        print("[ERROR] Ultralytics package is not installed.")
        return None
    except Exception as err:
        print(f"[ERROR] Evaluation failed: {err}")
        return None

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate Lunar Boulder Model")
    parser.add_argument("--weights", default="models/weights/best.pt")
    parser.add_argument("--data", default="datasets/lunar_boulders/data.yaml")
    parser.add_argument("--output", default="models/evaluation_metrics.json")
    args = parser.parse_args()

    evaluate_model(args.weights, args.data, args.output)
