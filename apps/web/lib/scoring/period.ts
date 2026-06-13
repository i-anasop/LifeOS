import type { PeriodScore } from "@lifeos/shared-types";

/**
 * Weekly/monthly score — docs/SCORING_ENGINE.md:
 * simple average of daily scores in the period, plus a separate
 * "consistency bonus": +2 per consecutive prayer-streak day, capped at +10.
 * The bonus is reported separately and NOT baked into the average.
 */
export function periodScore(
  periodStart: string,
  periodEnd: string,
  dailyScores: (number | null)[],
  prayerStreakLength: number,
): PeriodScore {
  const logged = dailyScores.filter((s): s is number => s != null);
  const average =
    logged.length > 0
      ? Math.round(logged.reduce((sum, s) => sum + s, 0) / logged.length)
      : null;

  return {
    periodStart,
    periodEnd,
    average,
    consistencyBonus: consistencyBonus(prayerStreakLength),
    daysLogged: logged.length,
  };
}

/** +2 per consecutive prayer-streak day, capped at +10. */
export function consistencyBonus(prayerStreakLength: number): number {
  return Math.min(10, Math.max(0, prayerStreakLength) * 2);
}
