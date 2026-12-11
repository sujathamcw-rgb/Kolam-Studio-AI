import { useEffect, useRef, useState } from "react";
import {
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Play,
  RotateCcw,
  Square,
  Trash2,
} from "lucide-react";
import { KolamPattern, KolamPoint } from "../types";

interface StrokePath {
  points: { x: number; y: number }[];
  width: number;
  color: string;
  symmetry: boolean;
}

export const KOLAM_COLORS = [
  { name: "Rice Flour White", value: "#fffaf0" },
  { name: "Marigold Gold", value: "#fbbf24" },
  { name: "Vermilion Red", value: "#f87171" },
  { name: "Lotus Pink", value: "#f472b6" },
  { name: "Peacock Teal", value: "#2dd4bf" },
  { name: "Emerald Leaf", value: "#4ade80" },
];

interface KolamCanvasProps {
  pattern: KolamPattern;
  level: 1 | 2 | 3;
  allowColor: boolean;
  showDots: boolean;
  currentStepIndex: number;
  isPlayingDemo: boolean;
  onTogglePlayDemo: () => void;
  onExportRef: (fn: () => string | null) => void;
}

const CANVAS_SIZE = 460;

export function KolamCanvas({
  pattern,
  level,
  allowColor,
  showDots,
  currentStepIndex,
  isPlayingDemo,
  onTogglePlayDemo,
  onExportRef,
}: KolamCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<StrokePath[]>([]);
  const [activeStroke, setActiveStroke] = useState<StrokePath | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [symmetryMode, setSymmetryMode] = useState(false);
  const [brushWidth, setBrushWidth] = useState(4);
  const [selectedColor, setSelectedColor] = useState("#fbbf24");

  useEffect(() => {
    setStrokes([]);
    setActiveStroke(null);
  }, [pattern.id]);

  useEffect(() => {
    onExportRef(() => {
      const canvas = canvasRef.current;
      return canvas ? canvas.toDataURL("image/png") : null;
    });
  }, [onExportRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const pad = 54;
    const inner = w - pad * 2;
    const maxIdx = Math.max(1, pattern.gridSize - 1);
    const gridToPx = (pt: KolamPoint) => ({
      x: pad + (pt.x / maxIdx) * inner,
      y: pad + (pt.y / maxIdx) * inner,
    });

    const grad = ctx.createRadialGradient(
      w / 2,
      h / 2,
      40,
      w / 2,
      h / 2,
      w * 0.72
    );
    grad.addColorStop(0, "#7c3225");
    grad.addColorStop(1, "#592017");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    if (showDots) {
      for (let r = 0; r < pattern.gridSize; r++) {
        for (let c = 0; c < pattern.gridSize; c++) {
          const p = gridToPx({ x: c, y: r });
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 250, 240, 0.85)";
          ctx.fill();
        }
      }
    }

    if (showGuide && level !== 1) {
      pattern.steps.forEach((step, sIdx) => {
        if (sIdx > currentStepIndex) return;
        const isCurrent = sIdx === currentStepIndex;
        ctx.save();
        ctx.strokeStyle = isCurrent
          ? step.color || "rgba(251, 191, 36, 0.88)"
          : "rgba(255, 250, 240, 0.32)";
        ctx.lineWidth = isCurrent ? 3.2 : 2.2;
        ctx.setLineDash(isCurrent ? [7, 6] : []);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        step.strokes.forEach((poly) => {
          if (poly.length < 2) return;
          ctx.beginPath();
          const start = gridToPx(poly[0]);
          ctx.moveTo(start.x, start.y);
          for (let i = 1; i < poly.length; i++) {
            const pt = gridToPx(poly[i]);
            ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        });
        ctx.restore();
      });
    }

    const drawChalkPolyline = (
      pts: { x: number; y: number }[],
      width: number,
      color: string,
      mirrorX = false,
      mirrorY = false
    ) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const px = (mirrorX ? 1 - pt.x : pt.x) * w;
        const py = (mirrorY ? 1 - pt.y : pt.y) * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(255, 250, 240, 0.25)";
      ctx.shadowBlur = 3;
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
    allStrokes.forEach((s) => {
      drawChalkPolyline(s.points, s.width, s.color, false, false);
      if (s.symmetry) {
        drawChalkPolyline(s.points, s.width, s.color, true, false);
        drawChalkPolyline(s.points, s.width, s.color, false, true);
        drawChalkPolyline(s.points, s.width, s.color, true, true);
      }
    });
  }, [pattern, level, showDots, currentStepIndex, showGuide, strokes, activeStroke]);

  function getNormPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormPoint(e);
    setActiveStroke({
      points: [pt],
      width: brushWidth,
      color: allowColor ? selectedColor : "#fffaf0",
      symmetry: symmetryMode,
    });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!activeStroke) return;
    const pt = getNormPoint(e);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  }

  function handlePointerUp() {
    if (!activeStroke) return;
    if (activeStroke.points.length > 1) {
      setStrokes((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${pattern.id}-kolam.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="space-y-3">
      {allowColor && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-900/15 bg-white px-3.5 py-2">
          <span className="text-xs font-semibold text-stone-700">
            Color Palette:
          </span>
          {KOLAM_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setSelectedColor(c.value)}
              title={c.name}
              className={`h-6 w-6 rounded-full border-2 transition ${
                selectedColor === c.value
                  ? "scale-110 border-stone-900 ring-2 ring-amber-400"
                  : "border-stone-300"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-900/15 bg-amber-50/70 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {level !== 1 && (
            <>
              <button
                type="button"
                onClick={onTogglePlayDemo}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  isPlayingDemo
                    ? "bg-emerald-700 text-white"
                    : "bg-amber-100 text-amber-950 hover:bg-amber-200"
                }`}
              >
                {isPlayingDemo ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
                {isPlayingDemo ? "Stop Demo" : "Watch Demo"}
              </button>

              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  showGuide
                    ? "bg-amber-600 text-white"
                    : "bg-white text-stone-700 hover:bg-stone-100"
                }`}
              >
                {showGuide ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                {showGuide ? "Guide On" : "Guide Off"}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setSymmetryMode((v) => !v)}
            title="Draw one corner and the other 3 corners appear automatically!"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              symmetryMode
                ? "bg-rose-800 text-white"
                : "bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            Mirror Mode (1→4)
          </button>

          <label className="ml-1 flex items-center gap-1.5 text-xs font-medium text-stone-700">
            Chalk
            <input
              type="range"
              min={2}
              max={8}
              value={brushWidth}
              onChange={(e) => setBrushWidth(Number(e.target.value))}
              className="w-16 accent-amber-600"
            />
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStrokes((s) => s.slice(0, -1))}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => setStrokes([])}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full max-w-[460px] touch-none rounded-2xl border-4 border-amber-950/20 shadow-lg cursor-crosshair"
        />
      </div>
    </div>
  );
}
