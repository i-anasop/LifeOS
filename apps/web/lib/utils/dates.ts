import { addDays, format, parseISO } from "date-fns";

export const DATE_FMT = "yyyy-MM-dd";

/** Today's date (YYYY-MM-DD) in the given IANA timezone — computed server-side
 *  from users.timezone per CLAUDE.md conventions. */
export function todayInTimezone(timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  // en-CA yields YYYY-MM-DD directly
  return formatter.format(new Date());
}

export function shiftDate(date: string, days: number): string {
  return format(addDays(parseISO(date), days), DATE_FMT);
}

export function isValidDateString(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(parseISO(value).getTime());
}

/** Inclusive list of dates from `from` to `to`. */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    out.push(cursor);
    cursor = shiftDate(cursor, 1);
  }
  return out;
}

export function formatDisplayDate(date: string): string {
  return format(parseISO(date), "EEEE, MMM d");
}
