"""
Dataset Validation Utility
Verifies dataset structure for YOLO training, checks annotation bounds,
and detects data leakage between train/val/test splits.
"""

import os
import glob
from pathlib import Path

def validate_dataset_structure(dataset_root):
    root = Path(dataset_root)
    print(f"[Dataset Validator] Checking directory structure at: {root.resolve()}")

    splits = ['train', 'val', 'test']
    report = {
        'valid': True,
        'splits': {},
        'errors': [],
        'warnings': []
    }

    image_hashes = {}

    for split in splits:
        img_dir = root / 'images' / split
        lbl_dir = root / 'labels' / split

        if not img_dir.exists():
            report['errors'].append(f"Missing images directory for split: {split} ({img_dir})")
            report['valid'] = False
            continue

        images = glob.glob(str(img_dir / "*.*"))
        labels = glob.glob(str(lbl_dir / "*.txt")) if lbl_dir.exists() else []

        valid_exts = {'.png', '.jpg', '.jpeg', '.tif', '.tiff'}
        image_files = [f for f in images if Path(f).suffix.lower() in valid_exts]

        report['splits'][split] = {
            'images_count': len(image_files),
            'labels_count': len(labels),
            'missing_labels': 0,
            'invalid_boxes': 0
        }

        # Check label pairing and bounding box validity
        for img_path in image_files:
            stem = Path(img_path).stem
            lbl_file = lbl_dir / f"{stem}.txt"

            if not lbl_file.exists():
                report['splits'][split]['missing_labels'] += 1
            else:
                with open(lbl_file, 'r') as f:
                    lines = f.readlines()
                    for line_idx, line in enumerate(lines):
                        parts = line.strip().split()
                        if len(parts) != 5:
                            report['warnings'].append(f"Malformed label in {lbl_file.name}:{line_idx+1}")
                            continue
                        cls_id, x, y, w, h = map(float, parts)
                        if not (0.0 <= x <= 1.0 and 0.0 <= y <= 1.0 and 0.0 < w <= 1.0 and 0.0 < h <= 1.0):
                            report['splits'][split]['invalid_boxes'] += 1
                            report['errors'].append(f"Box out of [0, 1] bounds in {lbl_file.name}: {x},{y},{w},{h}")
                            report['valid'] = False

            # Check for tile leakage (identical file names or roots across splits)
            base_name = stem.split('_tile_')[0] if '_tile_' in stem else stem
            if base_name in image_hashes:
                prev_split = image_hashes[base_name]
                if prev_split != split:
                    report['warnings'].append(f"Potential spatial tile leakage: source image '{base_name}' appears in both '{prev_split}' and '{split}'!")
            else:
                image_hashes[base_name] = split

    print("[Dataset Validator] Validation Report Summary:")
    for split, data in report['splits'].items():
        print(f"  - Split '{split}': {data['images_count']} images, {data['labels_count']} labels, {data['invalid_boxes']} invalid boxes")

    if report['errors']:
        print(f"  [ERROR] Found {len(report['errors'])} validation errors.")
    else:
        print("  [SUCCESS] Dataset structure passes scientific integrity criteria.")

    return report

if __name__ == "__main__":
    import sys
    ds_path = sys.argv[1] if len(sys.argv) > 1 else "datasets/lunar_boulders"
    validate_dataset_structure(ds_path)
