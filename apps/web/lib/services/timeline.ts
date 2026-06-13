import type { DailyEntry, SessionUser } from "@lifeos/shared-types";
import { getRepo } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";
import { isPrayerStreakDay } from "@/lib/scoring";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";

export interface TimelineMoment {
  date: string; // anchor date for ordering
  kind: "milestone" | "weekly" | "monthly";
  title: string;
  body: string | null;
}

function longestRun(
  entries: DailyEntry[],
  qualifies: (e: DailyEntry) => boolean,
): { length: number; endDate: string } | null {
  let best: { length: number; endDate: string } | null = null;
  let run = 0;
  let prevDate: string | null = null;
  for (const entry of entries) {
    const contiguous = prevDate !== null && entry.entryDate === shiftDate(prevDate, 1);
    run = qualifies(entry) ? (contiguous || run === 0 ? run + 1 : 1) : 0;
    if (run > 0 && (!best || run > best.length)) {
      best = { length: run, endDate: entry.entryDate };
    }
    prevDate = entry.entryDate;
  }
  return best && best.length >= 3 ? best : null;
}

/** Milestones derived from raw data + AI review memories, newest first. */
export async function getTimelineMoments(user: SessionUser): Promise<TimelineMoment[]> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const entries = await repo.getEntries(user.id, shiftDate(today, -364), today);
  const moments: TimelineMoment[] = [];

  // First logged day
  if (entries.length > 0) {
    moments.push({
      date: entries[0].entryDate,
      kind: "milestone",
      title: "The journey begins",
      body: `First day logged in LifeOS.`,
    });
  }

  // Personal best daily score
  const scored = entries.filter((e) => e.dailyScore != null);
  if (scored.length >= 5) {
    const best = scored.reduce((a, b) =>
      (b.dailyScore ?? 0) > (a.dailyScore ?? 0) ? b : a,
    );
    moments.push({
      date: best.entryDate,
      kind: "milestone",
      title: `Personal best: ${best.dailyScore}`,
      body: "Your highest daily score of the year so far.",
    });
  }

  // Longest prayer streak
  const prayerStreak = longestRun(entries, (e) => isPrayerStreakDay(e.prayers));
  if (prayerStreak) {
    moments.push({
      date: prayerStreak.endDate,
      kind: "milestone",
      title: `${prayerStreak.length}-day prayer streak`,
      body: "Every prayer accounted for, day after day.",
    });
  }

  // Longest gym streak (completed or rest day)
  const gymStreak = longestRun(
    entries,
    (e) => e.gym?.status === "completed" || e.gym?.status === "rest_day",
  );
  if (gymStreak) {
    moments.push({
      date: gymStreak.endDate,
      kind: "milestone",
      title: `${gymStreak.length} days without missing the gym`,
      body: "Training and recovery, perfectly on plan.",
    });
  }

  // AI review memories (decrypted in-memory only)
  const summaries = await repo.getMemorySummaries(user.id, null, 24);
  for (const summary of summaries) {
    try {
      moments.push({
        date: summary.periodEnd,
        kind: summary.periodType,
        title:
          summary.periodType === "weekly"
            ? `Week in review · ${summary.periodStart} → ${summary.periodEnd}`
            : `Month in review · ${summary.periodStart} → ${summary.periodEnd}`,
        body: decryptForUser(user.id, summary.summaryEncrypted),
      });
    } catch {
      // skip undecryptable
    }
  }

  return moments.sort((a, b) => (a.date > b.date ? -1 : 1));
}
