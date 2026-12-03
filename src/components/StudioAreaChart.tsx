"use client";

import { useState } from "react";

export interface ChartPoint {
  month: string;
  value: number;
  label: string;
}

interface StudioAreaChartProps {
  items: ChartPoint[];
  maxVal?: number;
  accent?: "primary" | "success";
}

export function StudioAreaChart({
  items,
  maxVal,
  accent = "primary",
}: StudioAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) return null;

  const width = 560;
  const height = 180;
  const padX = 28;
  const padTop = 24;
  const padBottom = 16;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const computedMax =
    maxVal ?? Math.max(1, ...items.map((item) => item.value));

  const points = items.map((item, idx) => {
    const x =
      items.length === 1
        ? width / 2
        : padX + (idx / (items.length - 1)) * chartW;
    const ratio = Math.min(1, Math.max(0, item.value / computedMax));
    const y = padTop + chartH - ratio * chartH;
    return { ...item, x, y };
  });

  // Build smooth cubic bezier path
  let linePath = "";
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      linePath += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
  }

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`
      : "";

  const strokeColor = accent === "success" ? "#1D4ED8" : "#1E293B";
  const dotFill = accent === "success" ? "#1D4ED8" : "#92400E";
  const gradId = `studio-area-${accent}`;

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="relative w-full h-48">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
          aria-label="Studio trend chart"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = padTop + chartH * step;
            return (
              <line
                key={step}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#E4E4E7"
                strokeWidth="1"
                strokeDasharray={step === 1 ? undefined : "4 4"}
              />
            );
          })}

          {/* Gradient Area Fill */}
          <path d={areaPath} fill={`url(#${gradId})`} />

          {/* Smooth Trend Line */}
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={pt.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + chartH}
                    stroke={dotFill}
                    strokeOpacity="0.3"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  fill="#FFFFFF"
                  stroke={dotFill}
                  strokeWidth="2.5"
                />
                {/* Value Pill Above Point */}
                <text
                  x={pt.x}
                  y={Math.max(12, pt.y - 11)}
                  textAnchor="middle"
                  className="fill-on-surface font-mono text-[11px] font-semibold"
                >
                  {pt.label}
                </text>
                {/* Invisible wider hit area */}
                <rect
                  x={pt.x - 24}
                  y={0}
                  width={48}
                  height={height}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* X-Axis Month Labels */}
      <div className="grid grid-cols-6 px-2 text-center">
        {items.map((item, idx) => (
          <span
            key={item.month}
            className={`font-label text-label-sm uppercase transition-colors ${
              hoveredIdx === idx
                ? "text-on-surface font-bold"
                : "text-on-surface-variant"
            }`}
          >
            {item.month}
          </span>
        ))}
      </div>
    </div>
  );
}

