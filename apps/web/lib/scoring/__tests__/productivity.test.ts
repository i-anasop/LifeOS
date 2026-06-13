import { describe, expect, it } from "vitest";
import { productivityScore } from "../productivity";

describe("productivityScore", () => {
  it("returns null when neither goals nor focus are logged", () => {
    expect(productivityScore(null, null, null)).toBeNull();
    expect(productivityScore(undefined, undefined, undefined)).toBeNull();
  });

  it("returns null when goals_total is 0 and no focus", () => {
    expect(productivityScore(3, 0, null)).toBeNull();
  });

  it("treats out-of-range focus as not logged", () => {
    expect(productivityScore(null, null, 0)).toBeNull();
    expect(productivityScore(null, null, 11)).toBeNull();
  });

  it("computes the documented formula when both are present", () => {
    // (3/4)*60 + (8/10)*40 = 45 + 32 = 77
    expect(productivityScore(3, 4, 8)).toBe(77);
    // perfect day
    expect(productivityScore(5, 5, 10)).toBe(100);
  });

  it("scores goals alone (focus contributes 0)", () => {
    expect(productivityScore(2, 4, null)).toBe(30);
    expect(productivityScore(4, 4, null)).toBe(60);
  });

  it("scores focus alone (goals contribute 0)", () => {
    expect(productivityScore(null, null, 10)).toBe(40);
    expect(productivityScore(null, null, 5)).toBe(20);
    expect(productivityScore(null, null, 1)).toBe(4);
  });

  it("clamps goals_completed to goals_total", () => {
    expect(productivityScore(10, 4, null)).toBe(60);
  });

  it("clamps negative goals_completed to 0", () => {
    expect(productivityScore(-2, 4, null)).toBe(0);
  });

  it("rounds to the nearest integer", () => {
    // (1/3)*60 = 20, (7/10)*40 = 28 → 48
    expect(productivityScore(1, 3, 7)).toBe(48);
    // (2/3)*60 = 40 → 40
    expect(productivityScore(2, 3, null)).toBe(40);
  });
});
