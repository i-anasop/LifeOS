"use client";

/** Correlation Matrix — visual grid of relationship strength between
 *  categories (docs/UI_DESIGN_SYSTEM.md analytics). Pearson r per pair. */
import type { MatrixCell } from "@/lib/analytics/correlations";
import { CATEGORY_KEYS } from "@/lib/analytics/correlations";
import { cn } from "@/lib/utils/cn";

const LABELS: Record<string, string> = {
  nutrition: "Nutrition",
  prayer: "Prayers",
  gym: "Gym",
  productivity: "Product.",
  mood: "Mood",
};

function cellStyle(r: number | null, diagonal: boolean): React.CSSProperties {
  if (diagonal) return { backgroundColor: "hsl(var(--surface-elevated))" };
  if (r == null) return { backgroundColor: "hsl(var(--surface-elevated) / 0.4)" };
  const alpha = Math.min(1, Math.abs(r)) * 0.85;
  return {
    backgroundColor:
      r >= 0
        ? `hsl(var(--accent-success) / ${alpha})`
        : `hsl(var(--accent-danger) / ${alpha})`,
  };
}

export function CorrelationMatrix({ cells }: { cells: MatrixCell[] }) {
  const byPair = new Map(cells.map((c) => [`${c.a}:${c.b}`, c]));

  return (
    <div className="overflow-x-auto scrollbar-none">
      <div
        className="grid min-w-[420px] gap-1"
        style={{ gridTemplateColumns: `72px repeat(${CATEGORY_KEYS.length}, 1fr)` }}
      >
        <span />
        {CATEGORY_KEYS.map((key) => (
          <span
            key={`col-${key}`}
            className="truncate pb-1 text-center text-[10px] font-medium text-text-secondary"
          >
            {LABELS[key]}
          </span>
        ))}
        {CATEGORY_KEYS.map((row) => (
          <>
            <span
              key={`row-${row}`}
              className="flex items-center text-[10px] font-medium text-text-secondary"
            >
              {LABELS[row]}
            </span>
            {CATEGORY_KEYS.map((col) => {
              const cell = byPair.get(`${row}:${col}`);
              const diagonal = row === col;
              return (
                <div
                  key={`${row}:${col}`}
                  title={
                    diagonal
                      ? LABELS[row]
                      : cell?.r != null
                        ? `${LABELS[row]} × ${LABELS[col]}: r=${cell.r} (n=${cell.n})`
                        : `${LABELS[row]} × ${LABELS[col]}: not enough data`
                  }
                  style={cellStyle(cell?.r ?? null, diagonal)}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-sm font-mono text-[10px] tabular-nums",
                    diagonal ? "text-text-secondary/50" : "text-text-primary/90",
                  )}
                >
                  {diagonal ? "—" : cell?.r != null ? cell.r.toFixed(2) : "·"}
                </div>
              );
            })}
          </>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-text-secondary">
        Pearson correlation of daily category scores, trailing 90 days. Green =
        move together, red = move opposite. “·” = under 10 shared days.
      </p>
    </div>
  );
}
