/**
 * Local correlation math for the Correlation Matrix UI (docs/PRD.md
 * analytics). Pearson r between daily category scores — deterministic and
 * free, complementing the AI Correlation Agent's narrative findings.
 */
import type { CategoryScores } from "@lifeos/shared-types";

export const CATEGORY_KEYS = [
  "nutrition",
  "prayer",
  "gym",
  "productivity",
  "mood",
] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const MIN_SAMPLES = 10;

/** Pearson correlation coefficient; null when undefined (n too small or
 *  zero variance). */
export function pearson(xs: number[], ys: number[]): number | null {
  const n = Math.min(xs.length, ys.length);
  if (n < MIN_SAMPLES) return null;

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let covariance = 0;
  let varX = 0;
  let varY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    covariance += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }
  if (varX === 0 || varY === 0) return null;
  return covariance / Math.sqrt(varX * varY);
}

export interface MatrixCell {
  a: CategoryKey;
  b: CategoryKey;
  /** Pearson r rounded to 2dp, or null when not computable. */
  r: number | null;
  /** Number of days where both categories were logged. */
  n: number;
}

/** Pairwise correlation matrix over days; only days where BOTH categories
 *  have scores count toward a pair. */
export function buildCorrelationMatrix(days: CategoryScores[]): MatrixCell[] {
  const cells: MatrixCell[] = [];
  for (const a of CATEGORY_KEYS) {
    for (const b of CATEGORY_KEYS) {
      if (a === b) {
        cells.push({ a, b, r: 1, n: days.length });
        continue;
      }
      const xs: number[] = [];
      const ys: number[] = [];
      for (const day of days) {
        const valueA = day[a];
        const valueB = day[b];
        if (valueA != null && valueB != null) {
          xs.push(valueA);
          ys.push(valueB);
        }
      }
      const r = pearson(xs, ys);
      cells.push({ a, b, r: r == null ? null : Math.round(r * 100) / 100, n: xs.length });
    }
  }
  return cells;
}
