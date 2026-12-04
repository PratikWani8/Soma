import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { Detection, HazardCell } from '../../types';

interface TerrainViewerProps {
  imageUrl: string;
}

export const TerrainViewer: React.FC<TerrainViewerProps> = ({ imageUrl }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    currentAnalysis,
    hazardMap,
    detections,
    selectedDetection,
    setSelectedDetection,
    viewerSettings,
    updateViewerSettings,
  } = useAnalysisStore();

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredCoords, setHoveredCoords] = useState<{ pxX: number; pxY: number; groundX?: number; groundY?: number } | null>(null);

  // 1. Load image
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      setImage(img);
      // Fit image to canvas view initially
      if (containerRef.current) {
        const cWidth = containerRef.current.clientWidth;
        const cHeight = containerRef.current.clientHeight;
        const scale = Math.min((cWidth - 40) / img.width, (cHeight - 40) / img.height, 1);
        const x = (cWidth - img.width * scale) / 2;
        const y = (cHeight - img.height * scale) / 2;
        setTransform({ scale, x, y });
      }
    };
  }, [imageUrl]);

  // Convert screen mouse coordinates to image-space coordinates
  const screenToImageCoords = useCallback((screenX: number, screenY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = screenX - rect.left;
    const clientY = screenY - rect.top;

    const imgX = (clientX - transform.x) / transform.scale;
    const imgY = (clientY - transform.y) / transform.scale;

    return { x: imgX, y: imgY };
  }, [transform]);

  // Filter detections by confidence and hazard category
  const filteredDetections = detections.filter((d) => {
    if (d.confidence < viewerSettings.minConfidenceFilter) return false;
    if (viewerSettings.hazardFilter !== 'ALL' && d.hazardCategory !== viewerSettings.hazardFilter) return false;
    return true;
  });

  // Render loop
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background
    ctx.fillStyle = '#101310';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!image) {
      ctx.fillStyle = '#929D90';
      ctx.font = '14px IBM Plex Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Awaiting Lunar Surface Image Feed...', canvas.width / 2, canvas.height / 2);
      return;
    }

    ctx.save();
    // Apply pan & zoom
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    // Draw base lunar surface image
    ctx.drawImage(image, 0, 0);

    // 2. Draw Hazard Heatmap Grid if enabled
    if (viewerSettings.showHazardGrid && hazardMap && hazardMap.cells) {
      ctx.save();
      ctx.globalAlpha = viewerSettings.hazardOpacity;

      hazardMap.cells.forEach((cell: HazardCell) => {
        const { xMin, yMin, xMax, yMax } = cell.pixelBounds;
        const w = xMax - xMin;
        const h = yMax - yMin;

        if (cell.classification === 'SAFE') {
          ctx.fillStyle = '#55A878';
        } else if (cell.classification === 'CAUTION') {
          ctx.fillStyle = '#D7A94E';
        } else {
          ctx.fillStyle = '#D96A5D';
        }
        ctx.fillRect(xMin, yMin, w, h);

        // Thin grid cell border
        ctx.strokeStyle = 'rgba(52, 59, 52, 0.6)';
        ctx.lineWidth = 1 / transform.scale;
        ctx.strokeRect(xMin, yMin, w, h);
      });
      ctx.restore();
    }

    // 3. Draw Bounding Boxes & Confidence Labels
    if (viewerSettings.showBoundingBoxes) {
      filteredDetections.forEach((det: Detection) => {
        const isSelected = selectedDetection?.detectionId === det.detectionId;
        const { xMin, yMin, xMax, yMax } = det.bbox;
        const w = xMax - xMin;
        const h = yMax - yMin;

        // Color by hazard classification or selection
        let strokeColor = '#55A878'; // SAFE default
        if (det.hazardCategory === 'CAUTION') strokeColor = '#D7A94E';
        if (det.hazardCategory === 'UNSAFE') strokeColor = '#D96A5D';
        if (isSelected) strokeColor = '#A8B7CF';

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = (isSelected ? 2.5 : 1.5) / transform.scale;
        ctx.strokeRect(xMin, yMin, w, h);

        // If selected, draw crosshair guide markers
        if (isSelected) {
          ctx.strokeStyle = '#A8B7CF';
          ctx.lineWidth = 1 / transform.scale;
          ctx.setLineDash([4 / transform.scale, 4 / transform.scale]);
          // Crosshair lines through center
          ctx.beginPath();
          ctx.moveTo(det.center.x - 20 / transform.scale, det.center.y);
          ctx.lineTo(det.center.x + 20 / transform.scale, det.center.y);
          ctx.moveTo(det.center.x, det.center.y - 20 / transform.scale);
          ctx.lineTo(det.center.x, det.center.y + 20 / transform.scale);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Draw Confidence / ID Tag
        if (viewerSettings.showLabels) {
          const fontSize = Math.max(10, Math.min(14, 12 / transform.scale));
          ctx.font = `${fontSize}px "IBM Plex Mono", monospace`;
          const text = viewerSettings.showConfidence
            ? `${det.detectionId} (${Math.round(det.confidence * 100)}%)`
            : det.detectionId;

          const textWidth = ctx.measureText(text).width;
          const tagHeight = fontSize + 4 / transform.scale;

          // Tag background
          ctx.fillStyle = isSelected ? '#A8B7CF' : 'rgba(16, 19, 16, 0.85)';
          ctx.fillRect(xMin, Math.max(0, yMin - tagHeight), textWidth + 6 / transform.scale, tagHeight);

          // Tag text
          ctx.fillStyle = isSelected ? '#101310' : strokeColor;
          ctx.fillText(text, xMin + 3 / transform.scale, Math.max(fontSize - 2, yMin - 3 / transform.scale));
        }
      });
    }

    ctx.restore();
  }, [image, transform, hazardMap, filteredDetections, selectedDetection, viewerSettings]);

  // Adjust canvas size on resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
        render();
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [render]);

  useEffect(() => {
    render();
  }, [render]);

  // Mouse wheel: Zoom in/out at mouse focal point
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!canvasRef.current) return;

    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newScale = Math.min(Math.max(transform.scale * zoomFactor, 0.1), 25);

    // Zoom centered on mouse pointer
    const newX = mouseX - (mouseX - transform.x) * (newScale / transform.scale);
    const newY = mouseY - (mouseY - transform.y) * (newScale / transform.scale);

    setTransform({ scale: newScale, x: newX, y: newY });
  };

  // Mouse drag: Pan image
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = screenToImageCoords(e.clientX, e.clientY);
    const pxX = Math.round(coords.x);
    const pxY = Math.round(coords.y);

    let groundX: number | undefined;
    let groundY: number | undefined;
    if (currentAnalysis?.horizontalResolution && currentAnalysis?.verticalResolution) {
      groundX = parseFloat((pxX * currentAnalysis.horizontalResolution).toFixed(2));
      groundY = parseFloat((pxY * currentAnalysis.verticalResolution).toFixed(2));
    }

    setHoveredCoords({ pxX, pxY, groundX, groundY });

    if (isDragging) {
      setTransform((prev) => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Click on canvas: Select boulder detection
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const imgCoords = screenToImageCoords(e.clientX, e.clientY);

    // Find clicked detection (inside bbox or closest center within tolerance)
    let clickedDet: Detection | null = null;
    let minDistance = 30 / transform.scale; // 30px click tolerance

    for (const det of filteredDetections) {
      // Check if inside bounding box
      if (
        imgCoords.x >= det.bbox.xMin &&
        imgCoords.x <= det.bbox.xMax &&
        imgCoords.y >= det.bbox.yMin &&
        imgCoords.y <= det.bbox.yMax
      ) {
        clickedDet = det;
        break;
      }

      // Check distance to center
      const dist = Math.hypot(imgCoords.x - det.center.x, imgCoords.y - det.center.y);
      if (dist < minDistance) {
        minDistance = dist;
        clickedDet = det;
      }
    }

    setSelectedDetection(clickedDet);
  };

  // Reset view to center image
  const handleResetView = () => {
    if (containerRef.current && image) {
      const cWidth = containerRef.current.clientWidth;
      const cHeight = containerRef.current.clientHeight;
      const scale = Math.min((cWidth - 40) / image.width, (cHeight - 40) / image.height, 1);
      const x = (cWidth - image.width * scale) / 2;
      const y = (cHeight - image.height * scale) / 2;
      setTransform({ scale, x, y });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-soma-bg overflow-hidden select-none">
      {/* Telemetry coordinate HUD (Top Left of Viewer) */}
      <div className="absolute top-3 left-3 z-10 bg-soma-panel/90 border border-soma-border px-3 py-1.5 rounded text-[11px] font-mono text-soma-muted pointer-events-none shadow-panel backdrop-blur-sm space-y-0.5">
        <div className="flex items-center space-x-2">
          <span className="text-soma-dim">PIXEL:</span>
          <span className="text-soma-primary font-medium">
            {hoveredCoords ? `X: ${hoveredCoords.pxX}px  Y: ${hoveredCoords.pxY}px` : 'CURSOR OFF CANVAS'}
          </span>
        </div>
        {hoveredCoords?.groundX !== undefined && (
          <div className="flex items-center space-x-2 text-[10px]">
            <span className="text-soma-dim">GROUND:</span>
            <span className="text-soma-accent">
              E: {hoveredCoords.groundX}m  N: {hoveredCoords.groundY}m
            </span>
          </div>
        )}
        <div className="text-[10px] text-soma-dim">
          MAGNIFICATION: <span className="text-soma-primary">{Math.round(transform.scale * 100)}%</span>
        </div>
      </div>

      {/* Reset view shortcut button */}
      <button
        onClick={handleResetView}
        className="absolute bottom-3 left-3 z-10 px-2.5 py-1 bg-soma-panel border border-soma-border hover:border-soma-accent text-[11px] font-mono text-soma-muted hover:text-soma-primary rounded shadow-subtle transition-colors"
      >
        [RESET VIEW]
      </button>

      {/* Main Scientific Canvas */}
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        className={`w-full h-full block ${isDragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
      />
    </div>
  );
};
