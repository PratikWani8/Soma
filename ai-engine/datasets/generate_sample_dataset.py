"""
Lunar Surface Dataset Generator & LROC Benchmark Synthesizer
Generates realistic lunar regolith surface tiles with boulder topography and ground-truth
YOLO annotations for testing, local model training, and CI/CD validation.
"""

import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path

def create_lunar_regolith_surface(width=1024, height=1024, num_craters=8):
    """
    Synthesizes scientific lunar regolith texture: fine grain noise, low albedo (0.07-0.12),
    and soft impact crater depressions.
    """
    # Baseline lunar grayscale background: mean ~110 with Perlin-like gentle slope variations
    base = np.random.normal(loc=115, scale=12, size=(height, width)).clip(40, 220).astype(np.uint8)
    img = Image.fromarray(base, mode='L')
    img = img.filter(ImageFilter.GaussianBlur(radius=1.8))
    draw = ImageDraw.Draw(img)

    # Add soft circular impact craters
    for _ in range(num_craters):
        crater_r = random.randint(30, 180)
        cx = random.randint(crater_r, width - crater_r)
        cy = random.randint(crater_r, height - crater_r)
        # Shadowed rim on left, illuminated rim on right (sun from azimuth ~45 deg)
        draw.ellipse([cx - crater_r, cy - crater_r, cx + crater_r, cy + crater_r], outline=90, width=4)
        draw.ellipse([cx - crater_r + 6, cy - crater_r + 4, cx + crater_r - 6, cy + crater_r - 4], fill=100)

    return img

def place_boulders_and_annotate(lunar_img, num_boulders=18):
    """
    Places realistic boulders: bright illuminated crest facing sun direction
    and dark shadow elongation cast onto regolith. Returns PIL image and YOLO bounding boxes.
    """
    width, height = lunar_img.size
    img = lunar_img.convert('RGB')
    draw = ImageDraw.Draw(img)

    boxes = []

    for _ in range(num_boulders):
        radius = random.randint(6, 32)
        cx = random.randint(radius + 20, width - radius - 40)
        cy = random.randint(radius + 20, height - radius - 40)

        # Shadow cast (direction: down-right, sun from top-left)
        shadow_len = int(radius * random.uniform(1.2, 2.2))
        shadow_box = [cx - radius + 3, cy - radius + 3, cx + radius + shadow_len, cy + radius + int(shadow_len * 0.7)]
        draw.ellipse(shadow_box, fill=(28, 30, 28))

        # Boulder core body (intermediate gray)
        body_box = [cx - radius, cy - radius, cx + radius, cy + radius]
        draw.ellipse(body_box, fill=(160, 165, 160))

        # Sunlit crest crescent (high albedo specular reflection)
        highlight_box = [cx - radius, cy - radius, cx + int(radius * 0.3), cy + int(radius * 0.3)]
        draw.ellipse(highlight_box, fill=(235, 240, 230))

        # Calculate normalized YOLO bounding box [class_id, x_center, y_center, width, height]
        # Include boulder body and immediate shadow
        x_min = cx - radius
        y_min = cy - radius
        x_max = cx + radius + int(shadow_len * 0.5)
        y_max = cy + radius + int(shadow_len * 0.3)

        box_w = (x_max - x_min) / width
        box_h = (y_max - y_min) / height
        box_cx = ((x_min + x_max) / 2) / width
        box_cy = ((y_min + y_max) / 2) / height

        boxes.append((0, round(box_cx, 5), round(box_cy, 5), round(box_w, 5), round(box_h, 5)))

    # Apply slight smoothing for natural orbital optical blend
    img = img.filter(ImageFilter.SMOOTH_MORE)
    return img, boxes

def generate_benchmark_dataset(target_dir="datasets/lunar_boulders", counts={"train": 15, "val": 4, "test": 3}):
    root = Path(target_dir)
    print(f"[Dataset Generator] Generating synthetic lunar boulder dataset in {root.resolve()}...")

    for split, count in counts.items():
        img_dir = root / "images" / split
        lbl_dir = root / "labels" / split
        img_dir.mkdir(parents=True, exist_ok=True)
        lbl_dir.mkdir(parents=True, exist_ok=True)

        for i in range(count):
            tile_name = f"lunar_nac_{split}_{str(i+1).zfill(3)}"
            regolith = create_lunar_regolith_surface(width=1024, height=1024, num_craters=random.randint(5, 12))
            boulder_img, boxes = place_boulders_and_annotate(regolith, num_boulders=random.randint(12, 35))

            # Save image
            img_path = img_dir / f"{tile_name}.png"
            boulder_img.save(img_path)

            # Save YOLO labels
            lbl_path = lbl_dir / f"{tile_name}.txt"
            with open(lbl_path, "w") as f:
                for b in boxes:
                    f.write(f"{b[0]} {b[1]} {b[2]} {b[3]} {b[4]}\n")

    # Write data.yaml
    yaml_content = f"""path: {root.resolve()}
train: images/train
val: images/val
test: images/test

names:
  0: boulder
"""
    with open(root / "data.yaml", "w") as f:
        f.write(yaml_content)

    print(f"[Dataset Generator] Created data.yaml and {sum(counts.values())} tiles with YOLO ground-truth annotations.")

if __name__ == "__main__":
    generate_benchmark_dataset()
