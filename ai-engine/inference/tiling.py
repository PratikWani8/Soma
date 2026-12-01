"""
High-Resolution Tiling Engine for Lunar Orbital Imagery
Splits massive lunar images into overlapping tiles, performs coordinate translation,
and merges redundant detections across tile seams via Global Non-Maximum Suppression.
"""

import numpy as np

class TilingEngine:
    def __init__(self, tile_size=1024, overlap_ratio=0.20):
        self.tile_size = int(tile_size)
        self.overlap_ratio = float(overlap_ratio)
        self.stride = int(self.tile_size * (1.0 - self.overlap_ratio))

    def split_image_into_tiles(self, image_np):
        """
        Splits image numpy array (H, W, C) into overlapping tiles with their global offset coordinates.
        Yields: (tile_image, offset_x, offset_y)
        """
        height, width = image_np.shape[:2]

        # If image is smaller than tile size, return image directly
        if width <= self.tile_size and height <= self.tile_size:
            yield image_np, 0, 0
            return

        y_points = list(range(0, max(1, height - self.tile_size + 1), self.stride))
        if len(y_points) == 0 or y_points[-1] + self.tile_size < height:
            y_points.append(max(0, height - self.tile_size))

        x_points = list(range(0, max(1, width - self.tile_size + 1), self.stride))
        if len(x_points) == 0 or x_points[-1] + self.tile_size < width:
            x_points.append(max(0, width - self.tile_size))

        # Deduplicate sorted points
        y_points = sorted(list(set(y_points)))
        x_points = sorted(list(set(x_points)))

        for y in y_points:
            for x in x_points:
                tile = image_np[y : min(y + self.tile_size, height), x : min(x + self.tile_size, width)]
                yield tile, x, y

    @staticmethod
    def translate_to_global_coords(tile_detections, offset_x, offset_y):
        """
        Converts tile-local bounding box coordinates [x1, y1, x2, y2]
        into full global image coordinate space.
        """
        global_detections = []
        for det in tile_detections:
            g_det = dict(det)
            g_det['bbox'] = {
                'x_min': int(det['bbox']['x_min'] + offset_x),
                'y_min': int(det['bbox']['y_min'] + offset_y),
                'x_max': int(det['bbox']['x_max'] + offset_x),
                'y_max': int(det['bbox']['y_max'] + offset_y),
            }
            g_det['center'] = {
                'x': round((g_det['bbox']['x_min'] + g_det['bbox']['x_max']) / 2, 1),
                'y': round((g_det['bbox']['y_min'] + g_det['bbox']['y_max']) / 2, 1),
            }
            g_det['width_pixels'] = int(g_det['bbox']['x_max'] - g_det['bbox']['x_min'])
            g_det['height_pixels'] = int(g_det['bbox']['y_max'] - g_det['bbox']['y_min'])
            global_detections.append(g_det)
        return global_detections

    @staticmethod
    def global_non_max_suppression(detections, iou_threshold=0.45):
        """
        Merges redundant detections across overlapping tile seams using standard IoU NMS.
        """
        if not detections:
            return []

        # Sort detections by confidence descending
        dets = sorted(detections, key=lambda d: d['confidence'], reverse=True)
        keep = []

        boxes = np.array([
            [d['bbox']['x_min'], d['bbox']['y_min'], d['bbox']['x_max'], d['bbox']['y_max']]
            for d in dets
        ], dtype=np.float32)
        scores = np.array([d['confidence'] for d in dets], dtype=np.float32)

        x1 = boxes[:, 0]
        y1 = boxes[:, 1]
        x2 = boxes[:, 2]
        y2 = boxes[:, 3]
        areas = (x2 - x1) * (y2 - y1)

        order = np.arange(len(dets))

        while order.size > 0:
            i = order[0]
            keep.append(dets[i])

            if order.size == 1:
                break

            xx1 = np.maximum(x1[i], x1[order[1:]])
            yy1 = np.maximum(y1[i], y1[order[1:]])
            xx2 = np.minimum(x2[i], x2[order[1:]])
            yy2 = np.minimum(y2[i], y2[order[1:]])

            w = np.maximum(0.0, xx2 - xx1)
            h = np.maximum(0.0, yy2 - yy1)
            inter = w * h

            iou = inter / (areas[i] + areas[order[1:]] - inter + 1e-6)

            inds = np.where(iou <= iou_threshold)[0]
            order = order[inds + 1]

        return keep
