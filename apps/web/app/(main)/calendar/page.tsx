import type { Metadata } from "next";
import { CalendarView, type CalendarDay } from "@/components/calendar/CalendarView";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { dailyScore } from "@/lib/scoring";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";

export const metadata: Metadata = { title: "Calendar" };
export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = (await getSessionUser())!;
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);
  const from = shiftDate(today, -181);

  const [entries, settings] = await Promise.all([
    repo.getEntries(user.id, from, today),
    repo.getSettings(user.id),
  ]);

  // Breakdown computed server-side via the scoring engine (single source of truth)
  const days: CalendarDay[] = entries.map((entry) => {
    const { daily, categories } = dailyScore(
      { ...entry, prayers: entry.prayers, gym: entry.gym },
      settings,
    );
    return { date: entry.entryDate, daily, categories };
  });

  return <CalendarView days={days} today={today} />;
}
