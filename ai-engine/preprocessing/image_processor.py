"""
Image Preprocessing Module for Lunar Surface Imagery
Handles format normalization, dynamic range adjustments, and lunar contrast enhancements (CLAHE).
"""

import numpy as np
from PIL import Image
import io

class LunarImageProcessor:
    @staticmethod
    def load_image(image_input):
        """
        Loads image from file path or bytes buffer into RGB numpy array and PIL Image.
        Supports PNG, JPEG, and TIFF.
        """
        if isinstance(image_input, (str, bytes, bytearray, io.BytesIO)):
            if isinstance(image_input, str):
                pil_img = Image.open(image_input)
            else:
                if isinstance(image_input, (bytes, bytearray)):
                    image_input = io.BytesIO(image_input)
                pil_img = Image.open(image_input)
        elif isinstance(image_input, Image.Image):
            pil_img = image_input
        else:
            raise ValueError(f"Unsupported image input type: {type(image_input)}")

        # Convert to RGB (lunar imagery is often single-channel grayscale or 16-bit TIFF)
        if pil_img.mode != 'RGB':
            pil_img = pil_img.convert('RGB')

        np_img = np.array(pil_img)
        return pil_img, np_img

    @staticmethod
    def enhance_regolith_contrast(np_img):
        """
        Applies scientific Contrast Limited Adaptive Histogram Equalization (CLAHE)
        to accentuate subtle boulder shadows and boulder rims on low-contrast lunar regolith.
        """
        try:
            import cv2
            # Convert RGB to LAB color space
            lab = cv2.cvtColor(np_img, cv2.COLOR_RGB2LAB)
            l, a, b = cv2.split(lab)
            
            # Apply CLAHE to L-channel
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
            cl = clahe.apply(l)
            
            # Merge channels back
            limg = cv2.merge((cl, a, b))
            enhanced = cv2.cvtColor(limg, cv2.COLOR_LAB2RGB)
            return enhanced
        except ImportError:
            # Fallback if cv2 not available
            return np_img

    @staticmethod
    def calculate_physical_dimensions(pixel_w, pixel_h, h_res=None, v_res=None):
        """
        Calculates physical width, height, and equivalent diameter in meters.
        If resolution is unavailable, returns None (never fabricates).
        """
        if h_res is None or v_res is None or h_res <= 0 or v_res <= 0:
            return None, None, None

        phys_w = float(pixel_w * h_res)
        phys_h = float(pixel_h * v_res)
        # Bounding-box derived equivalent diameter: sqrt(w * h)
        equiv_diam = float(np.sqrt(phys_w * phys_h))

        return round(phys_w, 3), round(phys_h, 3), round(equiv_diam, 3)
