import type { CategoryScores } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import {
  buildCorrelationMatrix,
  CATEGORY_KEYS,
  MIN_SAMPLES,
  pearson,
} from "../correlations";

describe("pearson", () => {
  it("returns 1 for perfectly correlated series", () => {
    const xs = Array.from({ length: 12 }, (_, i) => i);
    const ys = xs.map((x) => x * 3 + 5);
    expect(pearson(xs, ys)).toBeCloseTo(1, 10);
  });

  it("returns -1 for perfectly anti-correlated series", () => {
    const xs = Array.from({ length: 12 }, (_, i) => i);
    const ys = xs.map((x) => 100 - x);
    expect(pearson(xs, ys)).toBeCloseTo(-1, 10);
  });

  it("returns ~0 for uncorrelated series", () => {
    const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const ys = [5, -5, 5, -5, 5, -5, 5, -5, 5, -5, 5, -5];
    expect(Math.abs(pearson(xs, ys)!)).toBeLessThan(0.3);
  });

  it("returns null below the minimum sample size", () => {
    const xs = Array.from({ length: MIN_SAMPLES - 1 }, (_, i) => i);
    expect(pearson(xs, xs)).toBeNull();
  });

  it("returns null for zero-variance series", () => {
    const flat = Array(12).fill(50);
    const varying = Array.from({ length: 12 }, (_, i) => i);
    expect(pearson(flat, varying)).toBeNull();
    expect(pearson(varying, flat)).toBeNull();
  });
});

describe("buildCorrelationMatrix", () => {
  const day = (
    nutrition: number | null,
    prayer: number | null,
  ): CategoryScores => ({
    nutrition,
    prayer,
    gym: null,
    productivity: null,
    mood: null,
  });

  it("produces a full 5x5 grid with r=1 on the diagonal", () => {
    const cells = buildCorrelationMatrix([]);
    expect(cells).toHaveLength(CATEGORY_KEYS.length ** 2);
    for (const cell of cells.filter((c) => c.a === c.b)) {
      expect(cell.r).toBe(1);
    }
  });

  it("computes r only over days where both categories are logged", () => {
    const days = [
      ...Array.from({ length: 12 }, (_, i) => day(i * 5, i * 5 + 10)),
      day(90, null), // ignored for the nutrition×prayer pair
      day(null, 90),
    ];
    const cell = buildCorrelationMatrix(days).find(
      (c) => c.a === "nutrition" && c.b === "prayer",
    )!;
    expect(cell.n).toBe(12);
    expect(cell.r).toBeCloseTo(1, 2);
  });

  it("yields null r when a pair has too few shared days", () => {
    const days = Array.from({ length: 5 }, (_, i) => day(i * 10, i * 10));
    const cell = buildCorrelationMatrix(days).find(
      (c) => c.a === "nutrition" && c.b === "prayer",
    )!;
    expect(cell.r).toBeNull();
    expect(cell.n).toBe(5);
  });

  it("rounds r to two decimals", () => {
    const xs = [3, 7, 2, 9, 4, 8, 1, 6, 5, 10, 2, 7];
    const ys = [4, 6, 3, 8, 5, 9, 2, 5, 6, 9, 1, 8];
    const days = xs.map((x, i) => day(x, ys[i]));
    const cell = buildCorrelationMatrix(days).find(
      (c) => c.a === "nutrition" && c.b === "prayer",
    )!;
    expect(cell.r).not.toBeNull();
    expect(cell.r).toBe(Math.round(cell.r! * 100) / 100);
  });
});
