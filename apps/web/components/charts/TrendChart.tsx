"use client";

/** TrendChart — line/area chart with gradient fill and smooth load animation
 *  (docs/UI_DESIGN_SYSTEM.md). Recharts-based. */
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils/cn";

export interface TrendPoint {
  date: string;
  value: number | null;
}

interface TrendChartProps {
  data: TrendPoint[];
  color?: string;
  height?: number;
  yDomain?: [number, number];
  referenceValue?: number | null;
  referenceLabel?: string;
  referenceColor?: string;
  className?: string;
}

export function TrendChart({
  data,
  color = "#6366F1",
  height = 220,
  yDomain = [0, 100],
  referenceValue,
  referenceLabel,
  referenceColor = "hsl(var(--accent-success))",
  className,
}: TrendChartProps) {
  const gradientId = useId();

  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => d.slice(5).replace("-", "/")}
            tick={{ fill: "hsl(var(--text-secondary))", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            domain={yDomain}
            tick={{ fill: "hsl(var(--text-secondary))", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ stroke: "hsl(var(--border))" }}
            contentStyle={{
              background: "hsl(var(--surface-elevated))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 12,
              color: "hsl(var(--text-primary))",
              fontSize: 13,
            }}
            labelStyle={{ color: "hsl(var(--text-secondary))" }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            connectNulls
            animationDuration={900}
            animationEasing="ease-out"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          {referenceValue != null && (
            <ReferenceLine
              y={referenceValue}
              stroke={referenceColor}
              strokeDasharray="4 4"
              label={referenceLabel}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
