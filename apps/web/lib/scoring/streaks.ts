import type { Streaks } from "@lifeos/shared-types";
import { isPrayerStreakDay } from "./prayer";
import type { ScorableEntry } from "./types";

export interface StreakDay {
  /** YYYY-MM-DD */
  date: string;
  entry: ScorableEntry | null;
}

/**
 * Streaks counted backwards from the most recent day in `days`
 * (callers pass days sorted ascending, ending today in the user's timezone).
 *
 * - logging: consecutive days with any entry
 * - prayer:  consecutive days with zero missed prayers (all 5 logged)
 * - gym:     consecutive days with status completed or rest_day
 *
 * Today not yet logged doesn't break a streak — counting starts from the
 * latest logged day if the last day has no entry.
 */
export function computeStreaks(days: StreakDay[]): Streaks {
  const ordered = [...days].sort((a, b) => (a.date < b.date ? -1 : 1));

  // Allow today (last slot) to be pending without breaking streaks
  let end = ordered.length - 1;
  if (end >= 0 && ordered[end].entry == null) end -= 1;

  let logging = 0;
  let prayer = 0;
  let gym = 0;
  let loggingBroken = false;
  let prayerBroken = false;
  let gymBroken = false;

  for (let i = end; i >= 0; i--) {
    const { entry } = ordered[i];

    if (!loggingBroken && entry != null) logging += 1;
    else loggingBroken = true;

    if (!prayerBroken && entry != null && isPrayerStreakDay(entry.prayers)) {
      prayer += 1;
    } else {
      prayerBroken = true;
    }

    if (
      !gymBroken &&
      entry?.gym?.status &&
      (entry.gym.status === "completed" || entry.gym.status === "rest_day")
    ) {
      gym += 1;
    } else {
      gymBroken = true;
    }

    if (loggingBroken && prayerBroken && gymBroken) break;
  }

  return { logging, prayer, gym };
}
