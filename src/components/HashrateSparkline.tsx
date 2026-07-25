import type { HashrateResponse } from "@/lib/isk-api";

export function HashrateSparkline({
  data,
  className = "",
}: {
  data: HashrateResponse;
  className?: string;
}) {
  const points = data.hashrates ?? [];
  if (points.length < 2) return null;

  const w = 100;
  const h = 28;
  const xs = points.map((p) => p.timestamp);
  const ys = points.map((p) => p.avgHashrate);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;

  const path = points
    .map((p, i) => {
      const x = ((p.timestamp - xMin) / xRange) * w;
      const y = h - ((p.avgHashrate - yMin) / yRange) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
  const area = `${path} L${w},${h} L0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={`w-full h-7 ${className}`}
      aria-hidden
    >
      <path d={area} fill="currentColor" opacity="0.15" className="text-primary" />
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="text-primary"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}