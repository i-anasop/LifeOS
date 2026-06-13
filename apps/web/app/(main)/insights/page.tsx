import type { Metadata } from "next";
import { InsightsView } from "@/components/ai/InsightsView";
import { isAiEnabled } from "@/lib/ai/provider";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";
import { isPrayerStreakDay, prayerScore } from "@/lib/scoring";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";

export const metadata: Metadata = { title: "Insights" };
export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const user = (await getSessionUser())!;
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const from = shiftDate(today, -111);

  const [stored, entries, weeklySummaries, monthlySummaries] = await Promise.all([
    repo.getInsights(user.id, 30),
    repo.getEntries(user.id, from, today),
    repo.getMemorySummaries(user.id, "weekly", 1),
    repo.getMemorySummaries(user.id, "monthly", 1),
  ]);

  // Decrypt in-memory for this request only — never logged or re-persisted
  const insights = stored
    .filter((i) => i.insightType === "daily")
    .flatMap((insight) => {
      try {
        return [
          {
            id: insight.id,
            content: decryptForUser(user.id, insight.contentEncrypted),
            insightType: insight.insightType,
            date: insight.entryDate ?? insight.createdAt.slice(0, 10),
          },
        ];
      } catch {
        return [];
      }
    });

  const decryptSummary = (s: (typeof weeklySummaries)[number] | undefined) => {
    if (!s) return null;
    try {
      return {
        text: decryptForUser(user.id, s.summaryEncrypted),
        period: `${s.periodStart} → ${s.periodEnd}`,
      };
    } catch {
      return null;
    }
  };

  const scoreTrend = entries.slice(-30).map((entry) => ({
    date: entry.entryDate,
    value: entry.dailyScore ?? null,
  }));

  const prayerHeatmap = entries.map((entry) => ({
    date: entry.entryDate,
    value: isPrayerStreakDay(entry.prayers) ? 100 : prayerScore(entry.prayers),
  }));

  return (
    <InsightsView
      insights={insights}
      scoreTrend={scoreTrend}
      prayerHeatmap={prayerHeatmap}
      today={today}
      weeklyReview={decryptSummary(weeklySummaries[0])}
      monthlyReview={decryptSummary(monthlySummaries[0])}
      aiEnabled={isAiEnabled()}
    />
  );
}
