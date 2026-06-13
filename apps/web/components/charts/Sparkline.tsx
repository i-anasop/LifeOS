"use client";

/** Tiny inline sparkline for dashboard category mini-cards. Pure SVG. */
import { motion } from "framer-motion";

interface SparklineProps {
  values: (number | null)[];
  color?: string;
  width?: number;
  height?: number;
}

export function Sparkline({
  values,
  color = "hsl(var(--accent-primary))",
  width = 72,
  height = 24,
}: SparklineProps) {
  const points = values
    .map((value, i) => ({ value, i }))
    .filter((p): p is { value: number; i: number } => p.value != null);

  if (points.length < 2) {
    return (
      <svg width={width} height={height} aria-hidden>
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="hsl(var(--border))"
          strokeDasharray="2 3"
        />
      </svg>
    );
  }

  const min = Math.min(...points.map((p) => p.value));
  const max = Math.max(...points.map((p) => p.value));
  const span = max - min || 1;
  const stepX = width / (values.length - 1);
  const path = points
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"}${(p.i * stepX).toFixed(1)},${(
          height -
          2 -
          ((p.value - min) / span) * (height - 4)
        ).toFixed(1)}`,
    )
    .join(" ");

  return (
    <svg width={width} height={height} aria-hidden>
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </svg>
  );
}
