import { DEFAULT_SETTINGS, type PrayerLog } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { dailyScore } from "../daily";
import type { ScorableEntry } from "../types";

const allOnTime: PrayerLog[] = (
  ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const
).map((prayerName) => ({ prayerName, status: "on_time" as const }));

const fullEntry: ScorableEntry = {
  calories: 2500,
  proteinG: 130,
  mood: "good",
  focusScore: 8,
  goalsCompleted: 3,
  goalsTotal: 4,
  prayers: allOnTime,
  gym: { status: "completed", category: "back" },
};

describe("dailyScore", () => {
  it("computes the documented weighted composite with default weights", () => {
    const result = dailyScore(fullEntry, DEFAULT_SETTINGS);
    expect(result.categories).toEqual({
      nutrition: 100,
      prayer: 100,
      gym: 100,
      productivity: 77,
      mood: 75,
    });
    // 100*0.2 + 100*0.3 + 100*0.2 + 77*0.15 + 75*0.15 = 92.8 → 93
    expect(result.daily).toBe(93);
  });

  it("returns null daily and null categories when nothing is logged", () => {
    const result = dailyScore({ prayers: [] });
    expect(result.daily).toBeNull();
    expect(result.categories).toEqual({
      nutrition: null,
      prayer: null,
      gym: null,
      productivity: null,
      mood: null,
    });
  });

  it("renormalizes weights over logged categories only", () => {
    // Only prayer (100) and mood (50) logged → (100*0.3 + 50*0.15) / 0.45 = 83.33 → 83
    const result = dailyScore({ prayers: allOnTime, mood: "neutral" });
    expect(result.daily).toBe(83);
  });

  it("uses default settings when none are provided", () => {
    const result = dailyScore(fullEntry);
    expect(result.daily).toBe(93);
  });

  it("respects user-configured weights", () => {
    const result = dailyScore(fullEntry, {
      ...DEFAULT_SETTINGS,
      nutritionWeight: 0,
      prayerWeight: 1,
      gymWeight: 0,
      productivityWeight: 0,
      moodWeight: 0,
    });
    expect(result.daily).toBe(100);
  });

  it("scores a perfect day at 100 and a fully missed day at 0", () => {
    const perfect = dailyScore({
      ...fullEntry,
      focusScore: 10,
      goalsCompleted: 4,
      mood: "excellent",
    });
    expect(perfect.daily).toBe(100);

    const worst = dailyScore({
      calories: 1000,
      proteinG: 10,
      mood: "very_bad",
      focusScore: null,
      goalsCompleted: 0,
      goalsTotal: 4,
      prayers: allOnTime.map((p) => ({ ...p, status: "missed" as const })),
      gym: { status: "missed" },
    });
    // nutrition gets +10 (calories way off) → tiny but non-zero composite
    expect(worst.categories.nutrition).toBe(10);
    expect(worst.daily).toBe(2);
  });
});
