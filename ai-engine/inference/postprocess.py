"""
Inference Post-Processing Module
Handles boulder dimension estimation, format normalization, and detection labeling.
"""

from preprocessing.image_processor import LunarImageProcessor

class PostProcessor:
    @staticmethod
    def process_detections(raw_detections, h_res=None, v_res=None):
        """
        Enriches detections with physical dimensions (meters) if resolution is provided.
        Never fabricates physical values when resolution is None.
        """
        enriched = []
        for idx, det in enumerate(raw_detections):
            w_px = det['width_pixels']
            h_px = det['height_pixels']

            phys_w, phys_h, eq_diam = LunarImageProcessor.calculate_physical_dimensions(
                w_px, h_px, h_res, v_res
            )

            detection_id = det.get('detection_id') or f"BOULDER_{str(idx + 1).zfill(3)}"

            enriched_det = {
                "detection_id": detection_id,
                "class": "boulder",
                "confidence": round(float(det['confidence']), 4),
                "bbox": {
                    "x_min": int(det['bbox']['x_min']),
                    "y_min": int(det['bbox']['y_min']),
                    "x_max": int(det['bbox']['x_max']),
                    "y_max": int(det['bbox']['y_max']),
                },
                "center": {
                    "x": round(float(det['center']['x']), 1),
                    "y": round(float(det['center']['y']), 1),
                },
                "width_pixels": int(w_px),
                "height_pixels": int(h_px),
                "physical_width_m": phys_w,
                "physical_height_m": phys_h,
                "equivalent_diameter_m": eq_diam,
                "measurement_status": "calibrated" if eq_diam is not None else "pixels_only_uncalibrated"
            }
            enriched.append(enriched_det)

        return enriched
