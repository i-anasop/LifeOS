/**
 * Monthly Review Agent — docs/AI_AGENTS.md Agent 4.
 * Trigger: 1st-of-month cron (or on-demand). Input: 30-day data + prior
 * monthly summaries (long-term memory chain) + recent weekly reviews.
 */
import type { SessionUser } from "@lifeos/shared-types";
import { embedText, generateText } from "@/lib/ai/provider";
import { buildMonthlyReviewPrompt } from "@/lib/ai/prompts/monthly-review";
import { monthlyReviewOutputSchema } from "@/lib/ai/schemas";
import { getRepo } from "@/lib/db";
import { decryptForUser, encryptForUser } from "@/lib/encryption/server";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";
import { decryptSummaries, getProfileText, summarizePeriod } from "./shared";

export async function runMonthlyReviewAgent(
  user: SessionUser,
): Promise<{ review: string; periodStart: string; periodEnd: string; cached: boolean }> {
  const repo = getRepo();
  const periodEnd = todayInTimezone(user.timezone);
  const periodStart = shiftDate(periodEnd, -29);

  const existing = (await repo.getMemorySummaries(user.id, "monthly", 4)).find(
    (s) => s.periodEnd === periodEnd,
  );
  if (existing) {
    try {
      return {
        review: decryptForUser(user.id, existing.summaryEncrypted),
        periodStart: existing.periodStart,
        periodEnd: existing.periodEnd,
        cached: true,
      };
    } catch {
      // regenerate
    }
  }

  const entries = await repo.getEntries(user.id, periodStart, periodEnd);
  if (entries.length < 7) {
    throw Object.assign(
      new Error("Not enough logged days this month for a review (need 7+)"),
      { status: 422 },
    );
  }

  const monthJson = JSON.stringify(summarizePeriod(entries));
  const priorMonthly = decryptSummaries(
    user,
    await repo.getMemorySummaries(user.id, "monthly", 3),
  );
  const recentWeekly = decryptSummaries(
    user,
    await repo.getMemorySummaries(user.id, "weekly", 4),
  );

  const prompt = buildMonthlyReviewPrompt({
    monthJson,
    priorSummaries: priorMonthly.map((p) => `[${p.period}] ${p.text}`).join("\n\n"),
    weeklySummaries: recentWeekly.map((p) => `[${p.period}] ${p.text}`).join("\n\n"),
    profileText: await getProfileText(user),
  });

  const raw = await generateText(prompt, { maxOutputTokens: 700, timeoutMs: 20000 });
  const review = monthlyReviewOutputSchema.parse(raw);

  const encrypted = encryptForUser(user.id, review);
  await repo.saveInsight(user.id, "monthly", encrypted);
  await repo.saveMemorySummary(
    user.id,
    "monthly",
    periodStart,
    periodEnd,
    encrypted,
    await embedText(review),
  );

  return { review, periodStart, periodEnd, cached: false };
}
