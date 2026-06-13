import type { PrayerLog } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { computePrayerStats } from "../prayers";

const day = (prayers: PrayerLog[]) => ({ prayers });

describe("computePrayerStats", () => {
  it("returns empty stats with no data", () => {
    const s = computePrayerStats([]);
    expect(s.totalLogged).toBe(0);
    expect(s.onTimeRate).toBeNull();
    expect(s.jamaatRate).toBeNull();
    expect(s.mostMissed).toBeNull();
  });

  it("tallies statuses, jamaat, and rates", () => {
    const stats = computePrayerStats([
      day([
        { prayerName: "fajr", status: "on_time", jamaat: true },
        { prayerName: "dhuhr", status: "on_time", jamaat: false },
        { prayerName: "asr", status: "qaza", reason: "Busy / work" },
        { prayerName: "maghrib", status: "missed", reason: "Overslept" },
        { prayerName: "isha", status: "on_time", jamaat: true },
      ]),
    ]);
    expect(stats.totalLogged).toBe(5);
    expect(stats.onTime).toBe(3);
    expect(stats.qaza).toBe(1);
    expect(stats.missed).toBe(1);
    expect(stats.jamaat).toBe(2);
    expect(stats.jamaatRate).toBe(67); // 2/3
    expect(stats.onTimeRate).toBe(60); // 3/5
    expect(stats.qazaOwed).toBe(1);
  });

  it("identifies the most-missed prayer and aggregates reasons", () => {
    const stats = computePrayerStats([
      day([{ prayerName: "fajr", status: "missed", reason: "Overslept" }]),
      day([{ prayerName: "fajr", status: "missed", reason: "Overslept" }]),
      day([{ prayerName: "asr", status: "missed", reason: "Busy / work" }]),
    ]);
    expect(stats.mostMissed?.name).toBe("fajr");
    expect(stats.mostMissed?.missed).toBe(2);
    expect(stats.reasons[0]).toEqual({ reason: "Overslept", count: 2 });
    expect(stats.reasons[1]).toEqual({ reason: "Busy / work", count: 1 });
  });

  it("tracks per-prayer breakdown", () => {
    const stats = computePrayerStats([
      day([{ prayerName: "fajr", status: "on_time", jamaat: true }]),
      day([{ prayerName: "fajr", status: "qaza" }]),
    ]);
    const fajr = stats.perPrayer.find((p) => p.name === "fajr")!;
    expect(fajr).toMatchObject({ onTime: 1, qaza: 1, missed: 0, jamaat: 1, logged: 2 });
  });
});
