"use client";

/**
 * ScoreRing — circular animated progress ring for daily/weekly/monthly
 * scores (docs/UI_DESIGN_SYSTEM.md). Color shifts red→amber→green with the
 * score; numeral set in Geist Mono tabular figures.
 */
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils/cn";

export function scoreColor(score: number | null): string {
  if (score == null) return "hsl(var(--text-secondary))";
  if (score >= 80) return "hsl(var(--accent-success))";
  if (score >= 60) return "hsl(var(--accent-primary))";
  if (score >= 40) return "hsl(var(--accent-warning))";
  return "hsl(var(--accent-danger))";
}

interface ScoreRingProps {
  score: number | null;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

export function ScoreRing({
  score,
  size = 168,
  strokeWidth = 11,
  label,
  className,
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const spring = useSpring(0, { stiffness: 60, damping: 18 });
  const dashOffset = useTransform(
    spring,
    (value) => circumference * (1 - value / 100),
  );
  const displayed = useTransform(spring, (value) => Math.round(value));

  useEffect(() => {
    spring.set(score ?? 0);
  }, [score, spring]);

  const color = scoreColor(score);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score ?? undefined}
      aria-label={score == null ? "Not logged yet" : label ?? "Score"}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--surface-elevated))"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
          initial={false}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {score == null ? (
          <span className="max-w-[6.75rem] px-2 text-center text-[13px] font-medium leading-snug text-text-secondary">
            Not logged yet
          </span>
        ) : (
          <motion.span
            className="font-mono font-semibold tabular-nums"
            style={{ fontSize: size * 0.27, color }}
          >
            {displayed}
          </motion.span>
        )}
        {label && score != null && (
          <span className="mt-0.5 text-xs uppercase tracking-widest text-text-secondary">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
