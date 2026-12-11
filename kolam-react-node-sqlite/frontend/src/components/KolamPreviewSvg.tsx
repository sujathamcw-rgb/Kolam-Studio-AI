import { KolamPattern } from "../types";

interface KolamPreviewSvgProps {
  pattern: KolamPattern;
  size?: number;
}

export function KolamPreviewSvg({ pattern, size = 76 }: KolamPreviewSvgProps) {
  const pad = 12;
  const inner = size - pad * 2;
  const maxIdx = Math.max(1, pattern.gridSize - 1);
  const toPx = (val: number) => pad + (val / maxIdx) * inner;

  const dots: { cx: number; cy: number }[] = [];
  for (let r = 0; r < pattern.gridSize; r++) {
    for (let c = 0; c < pattern.gridSize; c++) {
      dots.push({ cx: toPx(c), cy: toPx(r) });
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0 rounded-lg border border-amber-900/30 bg-[#6e2c21] shadow-inner"
      aria-label={`${pattern.title} preview`}
    >
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.cx}
          cy={d.cy}
          r={1.6}
          fill="rgba(255, 250, 240, 0.55)"
        />
      ))}

      {pattern.steps.flatMap((step, sIdx) =>
        step.strokes.map((poly, pIdx) => {
          if (poly.length < 2) return null;
          const points = poly
            .map((pt) => `${toPx(pt.x).toFixed(1)},${toPx(pt.y).toFixed(1)}`)
            .join(" ");
          return (
            <polyline
              key={`${sIdx}-${pIdx}`}
              points={points}
              fill="none"
              stroke={step.color || "#fffaf0"}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })
      )}
    </svg>
  );
}
