"use client";

/**
 * HeatmapCalendar — GitHub-style contribution grid (docs/UI_DESIGN_SYSTEM.md).
 * Pure CSS grid: weeks as columns, weekdays as rows. Values 0–100 map to
 * accent intensity; null = unlogged.
 */
import { motion } from "framer-motion";
import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import { shiftDate } from "@/lib/utils/dates";

export interface HeatmapDatum {
  date: string;
  value: number | null;
}

interface HeatmapCalendarProps {
  data: HeatmapDatum[];
  /** Last date shown (defaults to max date in data). */
  endDate?: string;
  weeks?: number;
  onSelect?: (date: string) => void;
  className?: string;
}

function cellColor(value: number | null): string {
  if (value == null) return "hsl(var(--surface-elevated) / 0.6)";
  if (value >= 85) return "hsl(var(--accent-success))";
  if (value >= 70) return "hsl(var(--accent-success) / 0.65)";
  if (value >= 55) return "hsl(var(--accent-primary) / 0.6)";
  if (value >= 40) return "hsl(var(--accent-warning) / 0.55)";
  return "hsl(var(--accent-danger) / 0.55)";
}

export function HeatmapCalendar({
  data,
  endDate,
  weeks = 16,
  onSelect,
  className,
}: HeatmapCalendarProps) {
  const { columns, monthLabels } = useMemo(() => {
    const byDate = new Map(data.map((d) => [d.date, d.value]));
    const end = endDate ?? data[data.length - 1]?.date ?? "2026-01-01";
    // align the last column to end on the week containing `end` (Mon-start)
    const endDay = new Date(`${end}T00:00:00Z`).getUTCDay(); // 0=Sun
    const daysToSunday = endDay === 0 ? 0 : 7 - endDay;
    const gridEnd = shiftDate(end, daysToSunday);

    const cols: { date: string; value: number | null; future: boolean }[][] = [];
    const labels: { index: number; label: string }[] = [];
    let lastMonth = "";

    for (let w = weeks - 1; w >= 0; w--) {
      const col: { date: string; value: number | null; future: boolean }[] = [];
      for (let d = 6; d >= 0; d--) {
        const date = shiftDate(gridEnd, -(w * 7 + d));
        col.push({
          date,
          value: byDate.get(date) ?? null,
          future: date > end,
        });
      }
      const month = col[0].date.slice(0, 7);
      if (month !== lastMonth) {
        labels.push({
          index: cols.length,
          label: new Date(`${col[0].date}T00:00:00Z`).toLocaleString("en", {
            month: "short",
            timeZone: "UTC",
          }),
        });
        lastMonth = month;
      }
      cols.push(col);
    }
    return { columns: cols, monthLabels: labels.slice(1) };
  }, [data, endDate, weeks]);

  return (
    <div className={cn("overflow-x-auto scrollbar-none", className)}>
      <div className="inline-flex flex-col gap-1">
        <div className="relative h-4">
          {monthLabels.map(({ index, label }) => (
            <span
              key={`${index}-${label}`}
              className="absolute text-[10px] text-text-secondary"
              style={{ left: index * 16 }}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-1">
              {col.map((cell) => (
                <motion.button
                  key={cell.date}
                  type="button"
                  disabled={cell.future || !onSelect}
                  onClick={() => onSelect?.(cell.date)}
                  title={`${cell.date}${cell.value != null ? ` · ${cell.value}` : ""}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: cell.future ? 0 : 1, scale: 1 }}
                  transition={{ delay: colIdx * 0.015, duration: 0.2 }}
                  className="h-3 w-3 rounded-[3px] transition-transform hover:scale-125"
                  style={{ backgroundColor: cellColor(cell.value) }}
                  aria-label={`${cell.date}: ${cell.value ?? "not logged"}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
