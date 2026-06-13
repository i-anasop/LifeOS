import { describe, expect, it } from "vitest";
import { nutritionScore } from "../nutrition";

describe("nutritionScore", () => {
  it("returns null when neither calories nor protein are logged", () => {
    expect(nutritionScore(null, null, 2500, 120)).toBeNull();
    expect(nutritionScore(undefined, undefined, 2500, 120)).toBeNull();
  });

  it("returns null when targets are missing or zero", () => {
    expect(nutritionScore(2500, 120, null, null)).toBeNull();
    expect(nutritionScore(2500, 120, 0, 0)).toBeNull();
  });

  it("awards +60 when protein hits target", () => {
    expect(nutritionScore(null, 120, null, 120)).toBe(60);
    expect(nutritionScore(null, 150, null, 120)).toBe(60);
  });

  it("awards +40 when protein is within 80–99% of target", () => {
    expect(nutritionScore(null, 96, null, 120)).toBe(40); // exactly 80%
    expect(nutritionScore(null, 119, null, 120)).toBe(40);
  });

  it("awards 0 protein points below 80% of target", () => {
    expect(nutritionScore(null, 95, null, 120)).toBe(0);
    expect(nutritionScore(null, 0, null, 120)).toBe(0);
  });

  it("awards +40 when calories are within ±10% of target", () => {
    expect(nutritionScore(2500, null, 2500, null)).toBe(40);
    expect(nutritionScore(2750, null, 2500, null)).toBe(40); // exactly +10%
    expect(nutritionScore(2250, null, 2500, null)).toBe(40); // exactly -10%
  });

  it("awards +25 in the unspecified 10–20% deviation band", () => {
    expect(nutritionScore(2800, null, 2500, null)).toBe(25); // +12%
    expect(nutritionScore(3000, null, 2500, null)).toBe(25); // exactly +20%
    expect(nutritionScore(2100, null, 2500, null)).toBe(25); // -16%
  });

  it("awards +10 when calories are outside ±20% of target", () => {
    expect(nutritionScore(3001, null, 2500, null)).toBe(10);
    expect(nutritionScore(1500, null, 2500, null)).toBe(10);
  });

  it("sums protein and calorie components, capped at 100", () => {
    expect(nutritionScore(2500, 130, 2500, 120)).toBe(100); // 60 + 40
    expect(nutritionScore(2800, 130, 2500, 120)).toBe(85); // 60 + 25
    expect(nutritionScore(4000, 100, 2500, 120)).toBe(50); // 40 + 10
  });

  it("scores a single logged component when the other is missing", () => {
    expect(nutritionScore(2500, null, 2500, 120)).toBe(40);
    expect(nutritionScore(null, 130, 2500, 120)).toBe(60);
    // protein logged but no protein target → calories only
    expect(nutritionScore(2500, 130, 2500, null)).toBe(40);
    // calories logged but no calorie target → protein only
    expect(nutritionScore(2500, 130, null, 120)).toBe(60);
  });
});
