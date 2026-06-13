import type { PrayerLog } from "@lifeos/shared-types";

/**
 * Prayer score (0–100) — docs/SCORING_ENGINE.md:
 * each of 5 prayers: on_time = 20, qaza = 10, missed = 0. Sum = score.
 * Returns null when no prayers were logged for the day.
 * Unlogged prayers count 0 (same as missed), so a partial log still sums
 * over the 5-prayer maximum of 100.
 */
export function prayerScore(prayers: PrayerLog[]): number | null {
  if (!prayers || prayers.length === 0) return null;

  let score = 0;
  for (const prayer of prayers) {
    if (prayer.status === "on_time") score += 20;
    else if (prayer.status === "qaza") score += 10;
  }
  return Math.min(100, score);
}

/** A "prayer streak day" = a logged day with zero missed prayers across all 5. */
export function isPrayerStreakDay(prayers: PrayerLog[]): boolean {
  if (!prayers || prayers.length < 5) return false;
  return prayers.every((p) => p.status !== "missed");
}
