/**
 * Shared agent helpers — minimum-data summarization (CLAUDE.md AI rules:
 * agents receive summaries over full history wherever possible).
 */
import type { DailyEntry, SessionUser } from "@lifeos/shared-types";
import { getRepo, type StoredMemorySummary } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";

export function average(values: (number | null | undefined)[]): number | null {
  const nums = values.filter((v): v is number => v != null);
  return nums.length
    ? Math.round(nums.reduce((sum, v) => sum + v, 0) / nums.length)
    : null;
}

/** Compact per-period stats sent to review agents instead of raw rows. */
export function summarizePeriod(entries: DailyEntry[]): Record<string, unknown> {
  const moodCounts: Record<string, number> = {};
  for (const e of entries) {
    if (e.mood) moodCounts[e.mood] = (moodCounts[e.mood] ?? 0) + 1;
  }
  return {
    daysLogged: entries.length,
    avgDailyScore: average(entries.map((e) => e.dailyScore)),
    avgCalories: average(entries.map((e) => e.calories)),
    avgProteinG: average(entries.map((e) => e.proteinG)),
    avgFocus: average(entries.map((e) => e.focusScore)),
    avgDeepWorkMinutes: average(entries.map((e) => e.deepWorkMinutes)),
    prayersOnTime: entries.reduce(
      (sum, e) => sum + e.prayers.filter((p) => p.status === "on_time").length,
      0,
    ),
    prayersQaza: entries.reduce(
      (sum, e) => sum + e.prayers.filter((p) => p.status === "qaza").length,
      0,
    ),
    prayersMissed: entries.reduce(
      (sum, e) => sum + e.prayers.filter((p) => p.status === "missed").length,
      0,
    ),
    gymSessions: entries.filter((e) => e.gym?.status === "completed").length,
    gymMissed: entries.filter((e) => e.gym?.status === "missed").length,
    moodCounts,
    dailyScores: entries.map((e) => ({ date: e.entryDate, score: e.dailyScore })),
  };
}

/** Per-day compact rows for the correlation agent (numbers only). */
export function compactDailyRows(entries: DailyEntry[]): Record<string, unknown>[] {
  return entries.map((e) => ({
    date: e.entryDate,
    score: e.dailyScore,
    calories: e.calories,
    proteinG: e.proteinG,
    mood: e.mood,
    prayersOnTime: e.prayers.filter((p) => p.status === "on_time").length,
    prayersMissed: e.prayers.filter((p) => p.status === "missed").length,
    gym: e.gym?.status ?? null,
    focusScore: e.focusScore,
    deepWorkMinutes: e.deepWorkMinutes,
    goalsCompleted: e.goalsCompleted,
    goalsTotal: e.goalsTotal,
  }));
}

/** Decrypt prior memory summaries in-memory for prompt context. */
export function decryptSummaries(
  user: SessionUser,
  summaries: StoredMemorySummary[],
): { period: string; text: string }[] {
  return summaries.flatMap((s) => {
    try {
      return [
        {
          period: `${s.periodStart} → ${s.periodEnd} (${s.periodType})`,
          text: decryptForUser(user.id, s.summaryEncrypted),
        },
      ];
    } catch {
      return [];
    }
  });
}

/** Decrypted long-term profile, or null for new users. */
export async function getProfileText(user: SessionUser): Promise<string | null> {
  const encrypted = await getRepo().getProfile(user.id);
  if (!encrypted) return null;
  try {
    return decryptForUser(user.id, encrypted);
  } catch {
    return null;
  }
}

/** User-authored "about me", or null. */
export async function getAboutText(user: SessionUser): Promise<string | null> {
  const encrypted = await getRepo().getAbout(user.id);
  if (!encrypted) return null;
  try {
    return decryptForUser(user.id, encrypted);
  } catch {
    return null;
  }
}

/**
 * Full personal context for the agents: what the user told us about
 * themselves + the AI-maintained long-term profile. This is how the AI
 * "knows all about" the user.
 */
export async function getUserContext(user: SessionUser): Promise<string | null> {
  const [about, profile] = await Promise.all([
    getAboutText(user),
    getProfileText(user),
  ]);
  const parts: string[] = [];
  if (about) parts.push(`What the user has told you about themselves:\n${about}`);
  if (profile) parts.push(`Patterns you've observed over time:\n${profile}`);
  return parts.length ? parts.join("\n\n") : null;
}
