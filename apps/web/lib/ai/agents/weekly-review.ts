/**
 * Weekly Review Agent — docs/AI_AGENTS.md Agent 3.
 * Trigger: Sunday-night cron (or on-demand). Input: 7-day data + prior
 * weekly memory summaries. Output: narrative + trend + 1-2 recommendations.
 * Side effects: stores encrypted insight, encrypted memory summary with
 * embedding (RAG tier 2), and refreshes the long-term profile (tier 3).
 */
import type { SessionUser } from "@lifeos/shared-types";
import { embedText, generateText } from "@/lib/ai/provider";
import { buildWeeklyReviewPrompt } from "@/lib/ai/prompts/weekly-review";
import { weeklyReviewOutputSchema } from "@/lib/ai/schemas";
import { getRepo } from "@/lib/db";
import { decryptForUser, encryptForUser } from "@/lib/encryption/server";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";
import { decryptSummaries, getUserContext, summarizePeriod } from "./shared";
import { updateProfileFromWeekly } from "./profile";

export async function runWeeklyReviewAgent(
  user: SessionUser,
): Promise<{ review: string; periodStart: string; periodEnd: string; cached: boolean }> {
  const repo = getRepo();
  const periodEnd = todayInTimezone(user.timezone);
  const periodStart = shiftDate(periodEnd, -6);

  // Idempotent per period — one review per week-ending date
  const existing = (await repo.getMemorySummaries(user.id, "weekly", 8)).find(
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
      // fall through and regenerate
    }
  }

  const entries = await repo.getEntries(user.id, periodStart, periodEnd);
  if (entries.length < 2) {
    throw Object.assign(
      new Error("Not enough logged days this week for a review (need 2+)"),
      { status: 422 },
    );
  }

  const weekJson = JSON.stringify(summarizePeriod(entries));
  const prior = decryptSummaries(
    user,
    await repo.getMemorySummaries(user.id, "weekly", 3),
  );

  const prompt = buildWeeklyReviewPrompt({
    weekJson,
    priorSummaries: prior
      .map((p) => `[${p.period}] ${p.text}`)
      .join("\n\n"),
    profileText: await getUserContext(user),
  });

  const raw = await generateText(prompt, { maxOutputTokens: 500, timeoutMs: 15000 });
  const review = weeklyReviewOutputSchema.parse(raw);

  const encrypted = encryptForUser(user.id, review);
  await repo.saveInsight(user.id, "weekly", encrypted);
  await repo.saveMemorySummary(
    user.id,
    "weekly",
    periodStart,
    periodEnd,
    encrypted,
    await embedText(review),
  );

  // Tier-3 memory: evolve the long-term profile (best effort, non-blocking)
  try {
    await updateProfileFromWeekly(user, review, weekJson);
  } catch {
    // profile refresh failure must never fail the review itself
  }

  return { review, periodStart, periodEnd, cached: false };
}
