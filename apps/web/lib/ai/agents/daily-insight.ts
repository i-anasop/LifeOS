/**
 * Daily Insight Agent — docs/AI_AGENTS.md Agent 1.
 * Trigger: after daily entry submission. Input: today's entry + last 7 days
 * SUMMARIZED (minimum-data rule). Output: 1–3 sentence observation,
 * Zod-validated, stored encrypted.
 *
 * Privacy: `notesPlaintext` is decrypted client-side, used only inside this
 * request's prompt, and never logged or persisted.
 */
import type { DailyEntry, SessionUser } from "@lifeos/shared-types";
import { getRepo } from "@/lib/db";
import { encryptForUser } from "@/lib/encryption/server";
import { generateText } from "@/lib/ai/provider";
import { buildDailyInsightPrompt } from "@/lib/ai/prompts/daily-insight";
import { dailyInsightOutputSchema } from "@/lib/ai/schemas";
import { shiftDate } from "@/lib/utils/dates";
import { getUserContext } from "./shared";

function summarizeWeek(entries: DailyEntry[]): Record<string, unknown> {
  const logged = entries.filter((e) => e.dailyScore != null);
  const average = (values: (number | null | undefined)[]) => {
    const nums = values.filter((v): v is number => v != null);
    return nums.length
      ? Math.round(nums.reduce((sum, v) => sum + v, 0) / nums.length)
      : null;
  };
  const prayersOnTime = entries.reduce(
    (sum, e) => sum + e.prayers.filter((p) => p.status === "on_time").length,
    0,
  );
  const prayersMissed = entries.reduce(
    (sum, e) => sum + e.prayers.filter((p) => p.status === "missed").length,
    0,
  );
  return {
    daysLogged: logged.length,
    avgDailyScore: average(entries.map((e) => e.dailyScore)),
    avgCalories: average(entries.map((e) => e.calories)),
    avgProteinG: average(entries.map((e) => e.proteinG)),
    prayersOnTime,
    prayersMissed,
    gymSessions: entries.filter((e) => e.gym?.status === "completed").length,
    gymMissed: entries.filter((e) => e.gym?.status === "missed").length,
    moods: entries.map((e) => e.mood).filter(Boolean),
    avgFocus: average(entries.map((e) => e.focusScore)),
  };
}

function todaySnapshot(
  entry: DailyEntry,
  notesPlaintext?: string,
): Record<string, unknown> {
  // Minimum data needed — strip ids, ciphertext, and timestamps
  return {
    date: entry.entryDate,
    dailyScore: entry.dailyScore,
    calories: entry.calories,
    proteinG: entry.proteinG,
    waterMl: entry.waterMl,
    mood: entry.mood,
    prayers: entry.prayers,
    gym: entry.gym,
    deepWorkMinutes: entry.deepWorkMinutes,
    studyMinutes: entry.studyMinutes,
    focusScore: entry.focusScore,
    goals: { completed: entry.goalsCompleted, total: entry.goalsTotal },
    ...(notesPlaintext ? { reflection: notesPlaintext } : {}),
  };
}

export async function runDailyInsightAgent(
  user: SessionUser,
  entryDate: string,
  notesPlaintext?: string,
): Promise<{ insight: string; cached: boolean }> {
  const repo = getRepo();

  const entry = await repo.getEntry(user.id, entryDate);
  if (!entry) {
    throw Object.assign(new Error("No entry logged for this date"), {
      status: 404,
    });
  }

  const weekEntries = await repo.getEntries(
    user.id,
    shiftDate(entryDate, -7),
    shiftDate(entryDate, -1),
  );

  const prompt = buildDailyInsightPrompt({
    todayJson: JSON.stringify(todaySnapshot(entry, notesPlaintext)),
    weekSummaryJson: JSON.stringify(summarizeWeek(weekEntries)),
    // the AI now knows the user: their "about me" + observed long-term profile
    profileText: await getUserContext(user),
  });

  const raw = await generateText(prompt, { timeoutMs: 8000 });
  const insight = dailyInsightOutputSchema.parse(raw);

  // Stored encrypted at rest; replaces nothing — audit trail keeps history
  await repo.saveInsight(
    user.id,
    "daily",
    encryptForUser(user.id, insight),
    entry.id,
  );

  return { insight, cached: false };
}

/** Returns the already-generated insight for an entry, if any. */
export async function getExistingInsight(
  user: SessionUser,
  entryDate: string,
): Promise<string | null> {
  const repo = getRepo();
  const entry = await repo.getEntry(user.id, entryDate);
  if (!entry) return null;
  const stored = await repo.getInsightForEntry(user.id, entry.id);
  if (!stored) return null;
  try {
    const { decryptForUser } = await import("@/lib/encryption/server");
    return decryptForUser(user.id, stored.contentEncrypted);
  } catch {
    return null;
  }
}
