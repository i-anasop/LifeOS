import type { PrayerLog, PrayerName } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { isPrayerStreakDay, prayerScore } from "../prayer";

const all = (status: PrayerLog["status"]): PrayerLog[] =>
  (["fajr", "dhuhr", "asr", "maghrib", "isha"] as PrayerName[]).map(
    (prayerName) => ({ prayerName, status }),
  );

describe("prayerScore", () => {
  it("returns null when no prayers were logged", () => {
    expect(prayerScore([])).toBeNull();
    expect(prayerScore(undefined as unknown as PrayerLog[])).toBeNull();
  });

  it("scores 100 when all five prayers are on time", () => {
    expect(prayerScore(all("on_time"))).toBe(100);
  });

  it("scores 50 when all five prayers are qaza", () => {
    expect(prayerScore(all("qaza"))).toBe(50);
  });

  it("scores 0 when all five prayers are missed", () => {
    expect(prayerScore(all("missed"))).toBe(0);
  });

  it("sums mixed statuses (on_time=20, qaza=10, missed=0)", () => {
    const prayers: PrayerLog[] = [
      { prayerName: "fajr", status: "missed" },
      { prayerName: "dhuhr", status: "on_time" },
      { prayerName: "asr", status: "on_time" },
      { prayerName: "maghrib", status: "qaza" },
      { prayerName: "isha", status: "on_time" },
    ];
    expect(prayerScore(prayers)).toBe(70);
  });

  it("scores partial logs over the 5-prayer maximum", () => {
    expect(
      prayerScore([
        { prayerName: "fajr", status: "on_time" },
        { prayerName: "dhuhr", status: "on_time" },
      ]),
    ).toBe(40);
  });

  it("caps at 100 even with duplicate logs", () => {
    expect(prayerScore([...all("on_time"), ...all("on_time")])).toBe(100);
  });
});

describe("isPrayerStreakDay", () => {
  it("is true when all five prayers are non-missed", () => {
    expect(isPrayerStreakDay(all("on_time"))).toBe(true);
    expect(isPrayerStreakDay(all("qaza"))).toBe(true);
  });

  it("is false when any prayer is missed", () => {
    const prayers = all("on_time");
    prayers[0] = { prayerName: "fajr", status: "missed" };
    expect(isPrayerStreakDay(prayers)).toBe(false);
  });

  it("is false for partial or empty logs", () => {
    expect(isPrayerStreakDay([])).toBe(false);
    expect(
      isPrayerStreakDay([{ prayerName: "fajr", status: "on_time" }]),
    ).toBe(false);
    expect(isPrayerStreakDay(undefined as unknown as PrayerLog[])).toBe(false);
  });
});
