"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Tool = "pen" | "eraser";

type DrawingCanvasProps = {
  imageUrl: string;
  address: string;
  onBack: () => void;
};

function getPoint(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

export default function DrawingCanvas({
  imageUrl,
  address,
  onBack,
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#ef4444");
  const [lineWidth, setLineWidth] = useState(4);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setLoading(true);
    setError(null);

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      setLoading(false);
    };
    img.onerror = () => {
      setError("Failed to load map capture. Check your API key and try again.");
      setLoading(false);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const drawStroke = useCallback(
    (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = color;

      if (tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
      } else {
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.closePath();
    },
    [color, lineWidth, tool],
  );

  const startDrawing = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || loading) return;

      isDrawingRef.current = true;
      lastPointRef.current = getPoint(canvas, clientX, clientY);
    },
    [loading],
  );

  const continueDrawing = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !isDrawingRef.current || !lastPointRef.current) return;

      const point = getPoint(canvas, clientX, clientY);
      drawStroke(lastPointRef.current, point);
      lastPointRef.current = point;
    },
    [drawStroke],
  );

  const stopDrawing = useCallback(() => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  }, []);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    const safeName = address
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();
    link.download = `map-annotation${safeName ? `-${safeName}` : ""}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = imageUrl;
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Back to map
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTool("pen")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              tool === "pen"
                ? "bg-blue-600 text-white"
                : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            Pen
          </button>
          <button
            type="button"
            onClick={() => setTool("eraser")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              tool === "eraser"
                ? "bg-blue-600 text-white"
                : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            Eraser
          </button>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-600">
          Color
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            disabled={tool === "eraser"}
            className="h-9 w-12 cursor-pointer rounded border border-zinc-300 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-zinc-600">
          Size
          <input
            type="range"
            min={2}
            max={24}
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="w-28"
          />
          <span className="w-6 text-center tabular-nums">{lineWidth}</span>
        </label>

        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Clear drawings
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading || !!error}
          className="ml-auto rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save image
        </button>
      </div>

      <p className="truncate text-sm text-zinc-500">{address}</p>

      <div className="relative flex-1 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 shadow-inner">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 text-sm text-zinc-600">
            Loading capture...
          </div>
        )}
        {error && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90 p-6 text-center text-sm text-red-600">
            {error}
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-crosshair touch-none"
          onMouseDown={(e) => startDrawing(e.clientX, e.clientY)}
          onMouseMove={(e) => continueDrawing(e.clientX, e.clientY)}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={(e) => {
            e.preventDefault();
            const touch = e.touches[0];
            startDrawing(touch.clientX, touch.clientY);
          }}
          onTouchMove={(e) => {
            e.preventDefault();
            const touch = e.touches[0];
            continueDrawing(touch.clientX, touch.clientY);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            stopDrawing();
          }}
        />
      </div>
    </div>
  );
}
