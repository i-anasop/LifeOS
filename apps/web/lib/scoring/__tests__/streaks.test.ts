import type { PrayerLog } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { computeStreaks, type StreakDay } from "../streaks";
import type { ScorableEntry } from "../types";

const allOnTime: PrayerLog[] = (
  ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const
).map((prayerName) => ({ prayerName, status: "on_time" as const }));

const goodDay: ScorableEntry = {
  prayers: allOnTime,
  gym: { status: "completed" },
};

const badDay: ScorableEntry = {
  prayers: allOnTime.map((p) => ({ ...p, status: "missed" as const })),
  gym: { status: "missed" },
};

const day = (date: string, entry: ScorableEntry | null): StreakDay => ({
  date,
  entry,
});

describe("computeStreaks", () => {
  it("returns zero streaks for no days", () => {
    expect(computeStreaks([])).toEqual({ logging: 0, prayer: 0, gym: 0 });
  });

  it("counts consecutive days backwards from the most recent", () => {
    const streaks = computeStreaks([
      day("2026-06-09", null),
      day("2026-06-10", goodDay),
      day("2026-06-11", goodDay),
      day("2026-06-12", goodDay),
    ]);
    expect(streaks).toEqual({ logging: 3, prayer: 3, gym: 3 });
  });

  it("does not break streaks when today is not yet logged", () => {
    const streaks = computeStreaks([
      day("2026-06-10", goodDay),
      day("2026-06-11", goodDay),
      day("2026-06-12", null), // today, pending
    ]);
    expect(streaks).toEqual({ logging: 2, prayer: 2, gym: 2 });
  });

  it("breaks the prayer streak on a missed prayer but keeps logging streak", () => {
    const streaks = computeStreaks([
      day("2026-06-10", goodDay),
      day("2026-06-11", badDay),
      day("2026-06-12", goodDay),
    ]);
    expect(streaks.logging).toBe(3);
    expect(streaks.prayer).toBe(1);
    expect(streaks.gym).toBe(1);
  });

  it("counts rest days toward the gym streak", () => {
    const restDay: ScorableEntry = {
      prayers: allOnTime,
      gym: { status: "rest_day" },
    };
    const streaks = computeStreaks([
      day("2026-06-11", goodDay),
      day("2026-06-12", restDay),
    ]);
    expect(streaks.gym).toBe(2);
  });

  it("breaks the gym streak when gym was not logged", () => {
    const noGym: ScorableEntry = { prayers: allOnTime, gym: null };
    const streaks = computeStreaks([
      day("2026-06-11", goodDay),
      day("2026-06-12", noGym),
    ]);
    expect(streaks.gym).toBe(0);
    expect(streaks.prayer).toBe(2);
  });

  it("stops scanning after a gap in logging", () => {
    const streaks = computeStreaks([
      day("2026-06-08", goodDay),
      day("2026-06-09", null),
      day("2026-06-10", goodDay),
      day("2026-06-11", goodDay),
      day("2026-06-12", goodDay),
    ]);
    expect(streaks.logging).toBe(3);
  });

  it("handles all days unlogged", () => {
    const streaks = computeStreaks([
      day("2026-06-11", null),
      day("2026-06-12", null),
    ]);
    expect(streaks).toEqual({ logging: 0, prayer: 0, gym: 0 });
  });

  it("sorts unordered input by date", () => {
    const streaks = computeStreaks([
      day("2026-06-12", goodDay),
      day("2026-06-10", goodDay),
      day("2026-06-11", goodDay),
    ]);
    expect(streaks.logging).toBe(3);
  });
});
