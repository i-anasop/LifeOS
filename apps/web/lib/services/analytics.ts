import type {
  CategoryScores,
  PrayerLog,
  SessionUser,
} from "@lifeos/shared-types";
import { getLatestCorrelations } from "@/lib/ai/agents/correlations";
import { buildCorrelationMatrix, type MatrixCell } from "@/lib/analytics/correlations";
import { getRepo } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";
import { dailyScore } from "@/lib/scoring";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";

export interface AnalyticsDay {
  date: string;
  daily: number | null;
  categories: CategoryScores;
  calories: number | null;
  proteinG: number | null;
  focusScore: number | null;
  deepWorkMinutes: number | null;
  prayers: PrayerLog[];
}

export interface ReviewBlock {
  text: string;
  periodStart: string;
  periodEnd: string;
}

export interface AnalyticsData {
  today: string;
  days: AnalyticsDay[]; // oldest → newest, up to 365 days
  matrix: MatrixCell[]; // Pearson over trailing 90 days
  aiCorrelations: {
    factor_a: string;
    factor_b: string;
    strength: number;
    direction: "positive" | "negative";
    narrative: string;
  }[];
  weeklyReview: ReviewBlock | null;
  monthlyReview: ReviewBlock | null;
}

export async function getAnalyticsData(user: SessionUser): Promise<AnalyticsData> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const from = shiftDate(today, -364);

  const [entries, settings, aiCorrelations, weeklySummaries, monthlySummaries] =
    await Promise.all([
      repo.getEntries(user.id, from, today),
      repo.getSettings(user.id),
      getLatestCorrelations(user),
      repo.getMemorySummaries(user.id, "weekly", 1),
      repo.getMemorySummaries(user.id, "monthly", 1),
    ]);

  const days: AnalyticsDay[] = entries.map((entry) => {
    const { daily, categories } = dailyScore(
      { ...entry, prayers: entry.prayers, gym: entry.gym },
      settings,
    );
    return {
      date: entry.entryDate,
      daily,
      categories,
      calories: entry.calories ?? null,
      proteinG: entry.proteinG ?? null,
      focusScore: entry.focusScore ?? null,
      deepWorkMinutes: entry.deepWorkMinutes ?? null,
      prayers: entry.prayers,
    };
  });

  const ninetyFrom = shiftDate(today, -89);
  const matrix = buildCorrelationMatrix(
    days.filter((d) => d.date >= ninetyFrom).map((d) => d.categories),
  );

  const decryptReview = (
    summary: (typeof weeklySummaries)[number] | undefined,
  ): ReviewBlock | null => {
    if (!summary) return null;
    try {
      return {
        text: decryptForUser(user.id, summary.summaryEncrypted),
        periodStart: summary.periodStart,
        periodEnd: summary.periodEnd,
      };
    } catch {
      return null;
    }
  };

  return {
    today,
    days,
    matrix,
    aiCorrelations,
    weeklyReview: decryptReview(weeklySummaries[0]),
    monthlyReview: decryptReview(monthlySummaries[0]),
  };
}
