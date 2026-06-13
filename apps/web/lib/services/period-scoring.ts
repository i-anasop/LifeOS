import type { PeriodScore, SessionUser } from "@lifeos/shared-types";
import { getRepo } from "@/lib/db";
import { computeStreaks, periodScore, type StreakDay } from "@/lib/scoring";
import { dateRange, shiftDate, todayInTimezone } from "@/lib/utils/dates";

/** Rollup over the trailing `days` ending today (user's timezone). */
export async function trailingPeriodScore(
  user: SessionUser,
  days: number,
): Promise<PeriodScore> {
  const to = todayInTimezone(user.timezone);
  const from = shiftDate(to, -(days - 1));
  const entries = await getRepo().getEntries(user.id, from, to);

  const byDate = new Map(entries.map((e) => [e.entryDate, e]));
  const allDays = dateRange(from, to);
  const dailyScores = allDays.map((d) => byDate.get(d)?.dailyScore ?? null);

  const streakDays: StreakDay[] = allDays.map((date) => ({
    date,
    entry: byDate.get(date) ?? null,
  }));
  const { prayer } = computeStreaks(streakDays);

  return periodScore(from, to, dailyScores, prayer);
}
