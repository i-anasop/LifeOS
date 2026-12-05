import type {
  CategoryScores,
  DailyEntry,
  DiarySection,
  SessionUser,
  Streaks,
} from "@lifeos/shared-types";
import { getRepo } from "@/lib/db";
import { resolveDiarySections } from "@/lib/diary";
import { decryptForUser } from "@/lib/encryption/server";
import { computeStreaks, dailyScore, type StreakDay } from "@/lib/scoring";
import {
  buildQuranProgressSeries,
  getLatestQuranEntry,
  getQuranAyahProgress,
  summarizeQuranReading,
} from "@/lib/quran";
import { trailingPeriodScore } from "@/lib/services/period-scoring";
import { dateRange, shiftDate, todayInTimezone } from "@/lib/utils/dates";

export interface TrendPoint {
  date: string;
  value: number | null;
}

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
  weight: {
    currentKg: number | null;
    goalKg: number | null;
    trend: TrendPoint[];
  };
  quran: {
    progressPercent: number | null;
    totalAyahsRead: number;
    trend: TrendPoint[];
    latestReading: string | null;
  };
  streaks: Streaks;
  week: Awaited<ReturnType<typeof trailingPeriodScore>>;
  latestInsight:
    | { content: string; date: string | null; title: string }
    | null;
  sections: DiarySection[];
  /** The AI's evolving summary of who the user is (long-term profile). */
  aiProfile: string | null;
}

export async function getDashboardData(user: SessionUser): Promise<DashboardData> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const from = shiftDate(today, -41);
  const allFrom = "1970-01-01";

  const [allEntries, settings, week] = await Promise.all([
    repo.getEntries(user.id, allFrom, today),
    repo.getSettings(user.id),
    trailingPeriodScore(user, 7),
  ]);

  const entries = allEntries.filter(
    (entry) => entry.entryDate >= from && entry.entryDate <= today,
  );

  const byDate = new Map(entries.map((e) => [e.entryDate, e]));
  const allByDate = new Map(allEntries.map((e) => [e.entryDate, e]));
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

  const quranTrend = buildQuranProgressSeries(allEntries, sparkDates);
  const quranLatestEntry = getLatestQuranEntry(allEntries);
  const quranProgressPercent = quranTrend[quranTrend.length - 1]?.value ?? null;
  const totalAyahsRead = getQuranAyahProgress(allEntries);

  const latestWeightEntry = [...allEntries].reverse().find((entry) => entry.weightKg != null);
  const weightTrend: TrendPoint[] = sparkDates.map((date) => ({
    date,
    value: allByDate.get(date)?.weightKg ?? null,
  }));

  const streakDays: StreakDay[] = dateRange(from, today).map((date) => ({
    date,
    entry: byDate.get(date) ?? null,
  }));

  // Dashboard headline (P4): prefer today's daily insight; if today isn't
  // logged/insighted yet, fall back to this week's review summary, then to the
  // most recent daily insight.
  const decrypt = (buf: Buffer): string | null => {
    try {
      return decryptForUser(user.id, buf);
    } catch {
      return null;
    }
  };

  let latestInsight: DashboardData["latestInsight"] = null;

  if (todayEntry) {
    const todays = await repo.getInsightForEntry(user.id, todayEntry.id);
    const content = todays && decrypt(todays.contentEncrypted);
    if (content) {
      latestInsight = { content, date: today, title: "Today's insight" };
    }
  }

  if (!latestInsight) {
    const weekly = (await repo.getMemorySummaries(user.id, "weekly", 1))[0];
    const content = weekly && decrypt(weekly.summaryEncrypted);
    if (content) {
      latestInsight = {
        content,
        date: `${weekly.periodStart} → ${weekly.periodEnd}`,
        title: "This week",
      };
    }
  }

  if (!latestInsight) {
    const recent = (await repo.getInsightsByType(user.id, "daily", 1))[0];
    const content = recent && decrypt(recent.contentEncrypted);
    if (content) {
      latestInsight = {
        content,
        date: recent.entryDate,
        title: "Latest insight",
      };
    }
  }

  const profileEnc = await repo.getProfile(user.id);
  const aiProfile = profileEnc ? decrypt(profileEnc) : null;

  return {
    today,
    todayEntry,
    todayScore: todayResult.daily,
    todayCategories: todayResult.categories,
    aiProfile,
    weight: {
      currentKg: latestWeightEntry?.weightKg ?? null,
      goalKg: settings.weightGoalKg ?? null,
      trend: weightTrend,
    },
    quran: {
      progressPercent: quranProgressPercent,
      totalAyahsRead,
      trend: quranTrend,
      latestReading: quranLatestEntry
        ? summarizeQuranReading({
            surah: quranLatestEntry.quranSurah,
            startAyah: quranLatestEntry.quranStartAyah,
            endAyah: quranLatestEntry.quranEndAyah,
            juz: quranLatestEntry.quranJuz,
            page: quranLatestEntry.quranPage,
          })
        : null,
    },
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
    sections: resolveDiarySections(settings.diarySections),
  };
}
