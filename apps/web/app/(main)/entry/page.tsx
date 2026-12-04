import type { Metadata } from "next";
import { EntryForm } from "@/components/entry/EntryForm";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { getLatestQuranEntry } from "@/lib/quran";
import { isValidDateString, todayInTimezone } from "@/lib/utils/dates";

export const metadata: Metadata = { title: "Daily Entry" };
export const dynamic = "force-dynamic";

export default async function EntryPage({
  searchParams,
}: {
  searchParams: { date?: string };
}) {
  const user = (await getSessionUser())!;
  const today = todayInTimezone(user.timezone);
  // ?date= allows backfilling past days (US-11)
  const date =
    searchParams.date &&
    isValidDateString(searchParams.date) &&
    searchParams.date <= today
      ? searchParams.date
      : today;

  const repo = getRepo();
  const [entry, previousEntries, settings] = await Promise.all([
    repo.getEntry(user.id, date),
    repo.getEntries(user.id, "1970-01-01", date <= today ? date : today),
    repo.getSettings(user.id),
  ]);
  const previousQuranEntry = getLatestQuranEntry(
    previousEntries.filter((item) => item.entryDate < date),
  );
  return (
    <EntryForm
      key={date}
      date={date}
      initialEntry={entry}
      previousQuranEntry={previousQuranEntry}
      isToday={date === today}
      diarySections={settings.diarySections ?? null}
      targets={settings}
    />
  );
}
