'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  X, 
  Check, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Move, 
  RotateCcw,
  Loader2
} from 'lucide-react';

interface ImageCropperModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onCropComplete: (croppedImageUrl: string) => void;
  aspectRatio?: number; // default 16/9 = 1.7777777777777777
}

export default function ImageCropperModal({
  imageSrc,
  isOpen,
  onClose,
  onCropComplete,
  aspectRatio = 16 / 9,
}: ImageCropperModalProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const CANVAS_WIDTH = 640;
  const CANVAS_HEIGHT = Math.round(640 / aspectRatio); // 360

  // Calculate maximum allowed drag offsets so image ALWAYS 100% covers the 16:9 canvas
  const getClampedOffset = useCallback(
    (
      rawOffset: { x: number; y: number },
      curZoom: number,
      curRotation: number,
      img: HTMLImageElement
    ) => {
      const natW = img.naturalWidth || 1920;
      const natH = img.naturalHeight || 1080;

      const isFlipped = (curRotation % 180 !== 0);
      const orientW = isFlipped ? natH : natW;
      const orientH = isFlipped ? natW : natH;

      // Minimum scale so that oriented image completely covers the 16:9 canvas
      const coverScale = Math.max(CANVAS_WIDTH / orientW, CANVAS_HEIGHT / orientH);
      const totalScale = coverScale * Math.max(1, curZoom);

      // Rendered bounding dimensions
      const renderedOrientW = orientW * totalScale;
      const renderedOrientH = orientH * totalScale;

      const maxPanX = Math.max(0, (renderedOrientW - CANVAS_WIDTH) / 2);
      const maxPanY = Math.max(0, (renderedOrientH - CANVAS_HEIGHT) / 2);

      return {
        x: Math.min(maxPanX, Math.max(-maxPanX, rawOffset.x)),
        y: Math.min(maxPanY, Math.max(-maxPanY, rawOffset.y)),
      };
    },
    [CANVAS_WIDTH, CANVAS_HEIGHT]
  );

  // Render on interactive canvas
  const drawPreview = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const clamped = getClampedOffset(offset, zoom, rotation, img);

    const natW = img.naturalWidth || 1920;
    const natH = img.naturalHeight || 1080;
    const isFlipped = (rotation % 180 !== 0);
    const orientW = isFlipped ? natH : natW;
    const orientH = isFlipped ? natW : natH;

    const coverScale = Math.max(CANVAS_WIDTH / orientW, CANVAS_HEIGHT / orientH);
    const totalScale = coverScale * Math.max(1, zoom);

    const drawW = natW * totalScale;
    const drawH = natH * totalScale;

    ctx.save();
    // Translate to canvas center + user drag offset
    ctx.translate(CANVAS_WIDTH / 2 + clamped.x, CANVAS_HEIGHT / 2 + clamped.y);
    ctx.rotate((rotation * Math.PI) / 180);

    // Draw centered
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }, [CANVAS_WIDTH, CANVAS_HEIGHT, getClampedOffset, offset, zoom, rotation]);

  // Load image when modal opens
  useEffect(() => {
    if (!isOpen || !imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setRotation(0);
      setIsProcessing(false);
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  // Redraw whenever zoom, offset, or rotation changes
  useEffect(() => {
    drawPreview();
  }, [drawPreview]);

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !loadedImageRef.current) return;
    const rawX = e.clientX - dragStart.x;
    const rawY = e.clientY - dragStart.y;
    const clamped = getClampedOffset({ x: rawX, y: rawY }, zoom, rotation, loadedImageRef.current);
    setOffset(clamped);
  }, [isDragging, dragStart, getClampedOffset, zoom, rotation]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch Drag Handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - offset.x,
        y: e.touches[0].clientY - offset.y,
      });
    }
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDragging || e.touches.length !== 1 || !loadedImageRef.current) return;
    const rawX = e.touches[0].clientX - dragStart.x;
    const rawY = e.touches[0].clientY - dragStart.y;
    const clamped = getClampedOffset({ x: rawX, y: rawY }, zoom, rotation, loadedImageRef.current);
    setOffset(clamped);
  }, [isDragging, dragStart, getClampedOffset, zoom, rotation]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Zoom Handler
  const handleZoomChange = (newZoom: number) => {
    const clampedZoom = Math.min(Math.max(1, newZoom), 3.5);
    setZoom(clampedZoom);
    if (loadedImageRef.current) {
      setOffset((prev) => getClampedOffset(prev, clampedZoom, rotation, loadedImageRef.current!));
    }
  };

  // Wheel Zoom
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    handleZoomChange(zoom + delta);
  };

  // Rotate Handler
  const handleRotate = (degDelta: number) => {
    const newRotation = (rotation + degDelta + 360) % 360;
    setRotation(newRotation);
    if (loadedImageRef.current) {
      setOffset((prev) => getClampedOffset(prev, zoom, newRotation, loadedImageRef.current!));
    }
  };

  // Listeners for global mouse up / move during dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  // Export Full High-Resolution 1920x1080 16:9 Image
  const handleApplyCrop = async () => {
    const img = loadedImageRef.current;
    if (!img) return;
    setIsProcessing(true);

    try {
      const EXPORT_WIDTH = 1920;
      const EXPORT_HEIGHT = Math.round(EXPORT_WIDTH / aspectRatio); // 1080

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = EXPORT_WIDTH;
      exportCanvas.height = EXPORT_HEIGHT;
      const ctx = exportCanvas.getContext('2d');

      if (!ctx) throw new Error('Canvas context unavailable');

      const clamped = getClampedOffset(offset, zoom, rotation, img);

      const factor = EXPORT_WIDTH / CANVAS_WIDTH; // 1920 / 640 = 3

      const natW = img.naturalWidth || 1920;
      const natH = img.naturalHeight || 1080;
      const isFlipped = (rotation % 180 !== 0);
      const orientW = isFlipped ? natH : natW;
      const orientH = isFlipped ? natW : natH;

      const coverScale = Math.max(EXPORT_WIDTH / orientW, EXPORT_HEIGHT / orientH);
      const totalScale = coverScale * Math.max(1, zoom);

      const drawW = natW * totalScale;
      const drawH = natH * totalScale;

      ctx.save();
      ctx.translate(EXPORT_WIDTH / 2 + clamped.x * factor, EXPORT_HEIGHT / 2 + clamped.y * factor);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      exportCanvas.toBlob(
        async (blob) => {
          if (!blob) {
            setIsProcessing(false);
            return;
          }

          const file = new File([blob], `cropped-${Date.now()}.webp`, {
            type: 'image/webp',
          });

          const formData = new FormData();
          formData.append('file', file);

          try {
            const res = await fetch('/api/upload', {
              method: 'POST',
              body: formData,
            });
            const data = await res.json();
            if (data.status === 'success' && data.url) {
              onCropComplete(data.url);
              onClose();
            } else {
              const dataUrl = exportCanvas.toDataURL('image/webp', 0.90);
              onCropComplete(dataUrl);
              onClose();
            }
          } catch (err) {
            console.error('Upload error after crop, using dataUrl fallback:', err);
            const dataUrl = exportCanvas.toDataURL('image/webp', 0.90);
            onCropComplete(dataUrl);
            onClose();
          } finally {
            setIsProcessing(false);
          }
        },
        'image/webp',
        0.90
      );
    } catch (err) {
      console.error('Error during canvas crop:', err);
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <Move className="w-4 h-4 text-neutral-400" />
            <h3 className="font-bold text-sm sm:text-base">
              Position &amp; Frame Image (16:9)
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cropper Viewport */}
        <div className="p-6 bg-neutral-950 flex-1 flex flex-col items-center justify-center min-h-0 overflow-hidden">
          <p className="text-xs text-neutral-400 mb-3 text-center">
            Drag the image inside the 16:9 frame to position. Use the slider or mouse wheel to zoom.
          </p>

          {/* Interactive 16:9 Canvas Box */}
          <div
            ref={containerRef}
            className="relative w-full max-w-xl aspect-16/9 overflow-hidden bg-neutral-950 border-2 border-white/80 shadow-2xl select-none"
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onWheel={handleWheel}
              className="w-full h-full object-cover cursor-grab active:cursor-grabbing block"
              style={{ touchAction: 'none' }}
            />

            {/* Rule of Thirds Guidelines Grid */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20">
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div />
            </div>

            {/* 16:9 Frame Badge */}
            <div className="absolute bottom-2.5 right-2.5 bg-neutral-950/80 backdrop-blur-xs text-white text-[10px] font-mono px-2 py-0.5 border border-white/20 pointer-events-none">
              16:9 Ratio
            </div>
          </div>
        </div>

        {/* Controls Toolbar */}
        <div className="px-6 py-4 bg-neutral-900 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 text-white">
          {/* Zoom & Rotation Controls */}
          <div className="flex items-center gap-4 w-full sm:w-auto">
            {/* Zoom Slider */}
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.15)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <input
                type="range"
                min="1"
                max="3.5"
                step="0.05"
                value={zoom}
                onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                className="w-28 sm:w-36 accent-white cursor-pointer"
              />

              <button
                type="button"
                onClick={() => handleZoomChange(zoom + 0.15)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Rotate & Reset */}
            <div className="flex items-center gap-1 border-l border-neutral-800 pl-3">
              <button
                type="button"
                onClick={() => handleRotate(90)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                title="Rotate 90°"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                  setRotation(0);
                }}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                title="Reset Position"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-white text-neutral-950 hover:bg-neutral-200 cursor-pointer transition-all shadow-md disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Cropping &amp; Uploading...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply 16:9 Crop</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
