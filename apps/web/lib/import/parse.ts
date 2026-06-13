/**
 * Bulk import parser — turns a JSON or CSV file into validated
 * DailyEntryInput[] for backfilling historical data.
 *
 * Supported shapes (auto-detected by content):
 *
 * 1. CSV — header row + one row per day. Only `date` is required; blank
 *    cells mean "not logged". Columns:
 *      date,calories,protein,carbs,fats,water,weight,mood,
 *      fajr,dhuhr,asr,maghrib,isha,gym,gymCategory,gymDuration,
 *      deepWork,study,focus,goalsCompleted,goalsTotal
 *
 * 2. JSON — an array of flat day objects (same keys as the CSV columns),
 *    or an object { "entries": [ ... ] }. A LifeOS export file is also
 *    accepted (its nested `prayers` array / `gym` object are understood).
 *
 * Values:
 *   date            YYYY-MM-DD (required)
 *   mood            excellent | good | neutral | bad | very_bad
 *   fajr…isha       on_time | qaza | missed
 *   gym             completed | rest_day | missed
 *   numbers         plain numbers; blank/empty = not logged
 *
 * Notes are intentionally NOT imported — they are end-to-end encrypted, so
 * add reflections per-day after importing if you want them.
 */
import {
  PRAYER_NAMES,
  type DailyEntryInput,
  type GymLog,
  type PrayerLog,
} from "@lifeos/shared-types";
import { dailyEntryInputSchema } from "@/lib/validation";

export interface ParsedImport {
  entries: DailyEntryInput[];
  errors: { row: number; message: string }[];
  total: number;
}

const toNum = (v: unknown): number | undefined => {
  if (v === undefined || v === null || v === "") return undefined;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  return Number.isFinite(n) ? n : undefined;
};

const toStr = (v: unknown): string | undefined => {
  if (v === undefined || v === null) return undefined;
  const s = String(v).trim();
  return s === "" ? undefined : s;
};

/** Normalize one raw row (flat or nested/export) into a DailyEntryInput candidate. */
function normalizeRow(raw: Record<string, unknown>): Record<string, unknown> {
  // prayers: explicit array (export) or per-prayer columns (flat)
  let prayers: PrayerLog[] = [];
  if (Array.isArray(raw.prayers)) {
    prayers = raw.prayers as PrayerLog[];
  } else {
    for (const name of PRAYER_NAMES) {
      const status = toStr(raw[name]);
      if (status) prayers.push({ prayerName: name, status } as PrayerLog);
    }
  }

  // gym: nested object (export) or flat columns
  let gym: GymLog | null = null;
  if (raw.gym && typeof raw.gym === "object") {
    gym = raw.gym as GymLog;
  } else if (toStr(raw.gym)) {
    gym = {
      status: toStr(raw.gym) as GymLog["status"],
      category: (toStr(raw.gymCategory) as GymLog["category"]) ?? null,
      customLabel: toStr(raw.gymCustom) ?? null,
      durationMinutes: toNum(raw.gymDuration) ?? null,
    };
  }

  return {
    entryDate: toStr(raw.date ?? raw.entryDate),
    calories: toNum(raw.calories),
    proteinG: toNum(raw.protein ?? raw.proteinG),
    carbsG: toNum(raw.carbs ?? raw.carbsG),
    fatsG: toNum(raw.fats ?? raw.fatsG),
    waterMl: toNum(raw.water ?? raw.waterMl),
    weightKg: toNum(raw.weight ?? raw.weightKg),
    mood: toStr(raw.mood),
    notesEncrypted: null, // notes are E2EE — never imported in plaintext
    deepWorkMinutes: toNum(raw.deepWork ?? raw.deepWorkMinutes),
    studyMinutes: toNum(raw.study ?? raw.studyMinutes),
    focusScore: toNum(raw.focus ?? raw.focusScore),
    goalsCompleted: toNum(raw.goalsCompleted),
    goalsTotal: toNum(raw.goalsTotal),
    prayers,
    gym,
  };
}

/** Minimal RFC-4180-ish CSV tokenizer (handles quotes, "" escapes, CRLF). */
export function parseCsvText(text: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      field = "";
      row = [];
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  // drop fully-empty rows
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function rawRowsFromText(text: string): Record<string, unknown>[] {
  const trimmed = text.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.entries)) return parsed.entries;
    if (parsed && typeof parsed === "object") return [parsed];
    throw new Error("JSON must be an array of days or { entries: [...] }");
  }
  // CSV
  const table = parseCsvText(text);
  if (table.length < 2) {
    throw new Error("CSV needs a header row and at least one data row");
  }
  const headers = table[0].map((h) => h.trim());
  return table.slice(1).map((cells) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      obj[h] = cells[i];
    });
    return obj;
  });
}

export function parseImport(text: string): ParsedImport {
  let rawRows: Record<string, unknown>[];
  try {
    rawRows = rawRowsFromText(text);
  } catch (error) {
    return {
      entries: [],
      errors: [
        { row: 0, message: error instanceof Error ? error.message : "Unreadable file" },
      ],
      total: 0,
    };
  }

  const entries: DailyEntryInput[] = [];
  const errors: { row: number; message: string }[] = [];

  rawRows.forEach((raw, i) => {
    const rowNum = i + 1;
    try {
      const parsed = dailyEntryInputSchema.parse(normalizeRow(raw));
      entries.push(parsed);
    } catch (error) {
      const issue =
        error && typeof error === "object" && "issues" in error
          ? (error as { issues: { path: (string | number)[]; message: string }[] })
              .issues[0]
          : null;
      const where = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
      errors.push({
        row: rowNum,
        message: issue ? `${where}${issue.message}` : "Invalid row",
      });
    }
  });

  return { entries, errors, total: rawRows.length };
}
