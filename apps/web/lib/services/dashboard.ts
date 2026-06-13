import type {
  CategoryScores,
  DailyEntry,
  SessionUser,
  Streaks,
} from "@lifeos/shared-types";
import { getRepo } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";
import { computeStreaks, dailyScore, type StreakDay } from "@/lib/scoring";
import { trailingPeriodScore } from "@/lib/services/period-scoring";
import { dateRange, shiftDate, todayInTimezone } from "@/lib/utils/dates";

export interface DashboardData {
  today: string;
  todayEntry: DailyEntry | null;
  todayScore: number | null;
  todayCategories: CategoryScores;
  /** last 14 days of category scores for sparklines (oldest → newest) */
  sparklines: {
    dates: string[];
    nutrition: (number | null)[];
    prayer: (number | null)[];
    gym: (number | null)[];
    productivity: (number | null)[];
  };
  streaks: Streaks;
  week: Awaited<ReturnType<typeof trailingPeriodScore>>;
  latestInsight: { content: string; date: string | null } | null;
}

export async function getDashboardData(user: SessionUser): Promise<DashboardData> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const from = shiftDate(today, -41);

  const [entries, settings, week, insights] = await Promise.all([
    repo.getEntries(user.id, from, today),
    repo.getSettings(user.id),
    trailingPeriodScore(user, 7),
    repo.getInsights(user.id, 1),
  ]);

  const byDate = new Map(entries.map((e) => [e.entryDate, e]));
  const todayEntry = byDate.get(today) ?? null;

  const todayResult = todayEntry
    ? dailyScore(
        { ...todayEntry, prayers: todayEntry.prayers, gym: todayEntry.gym },
        settings,
      )
    : {
        daily: null,
        categories: {
          nutrition: null,
          prayer: null,
          gym: null,
          productivity: null,
          mood: null,
        } satisfies CategoryScores,
      };

  const sparkDates = dateRange(shiftDate(today, -13), today);
  const sparkScores = sparkDates.map((date) => {
    const entry = byDate.get(date);
    if (!entry) return null;
    return dailyScore({ ...entry, prayers: entry.prayers, gym: entry.gym }, settings)
      .categories;
  });

  const streakDays: StreakDay[] = dateRange(from, today).map((date) => ({
    date,
    entry: byDate.get(date) ?? null,
  }));

  let latestInsight: DashboardData["latestInsight"] = null;
  const stored = insights[0];
  if (stored) {
    try {
      latestInsight = {
        content: decryptForUser(user.id, stored.contentEncrypted),
        date: stored.entryDate,
      };
    } catch {
      // undecryptable insight (e.g. rotated key) — show nothing rather than fail
    }
  }

  return {
    today,
    todayEntry,
    todayScore: todayResult.daily,
    todayCategories: todayResult.categories,
    sparklines: {
      dates: sparkDates,
      nutrition: sparkScores.map((s) => s?.nutrition ?? null),
      prayer: sparkScores.map((s) => s?.prayer ?? null),
      gym: sparkScores.map((s) => s?.gym ?? null),
      productivity: sparkScores.map((s) => s?.productivity ?? null),
    },
    streaks: computeStreaks(streakDays),
    week,
    latestInsight,
  };
}
