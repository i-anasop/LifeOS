import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { parseImport } from "@/lib/import/parse";
import { dailyScore } from "@/lib/scoring";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_ROWS = 800;

const bodySchema = z.object({
  text: z.string().min(1).max(5_000_000),
});

/**
 * POST /api/import — bulk backfill from a JSON/CSV file.
 * Parses + validates each row, computes the daily score server-side, and
 * upserts (re-importing a date overwrites it). Returns a per-row summary.
 */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const { text } = bodySchema.parse(await request.json());

  const { entries, errors, total } = parseImport(text);

  if (total > MAX_ROWS) {
    throw Object.assign(
      new Error(`Too many rows (${total}). Import up to ${MAX_ROWS} at a time.`),
      { status: 413 },
    );
  }

  const repo = getRepo();
  const settings = await repo.getSettings(user.id);

  let imported = 0;
  const importErrors = [...errors];
  for (const entry of entries) {
    try {
      const { daily } = dailyScore(
        { ...entry, prayers: entry.prayers, gym: entry.gym },
        settings,
      );
      await repo.upsertEntry(user.id, entry, daily);
      imported += 1;
    } catch {
      importErrors.push({ row: 0, message: `Failed to save ${entry.entryDate}` });
    }
  }

  return NextResponse.json({
    total,
    imported,
    failed: total - imported,
    errors: importErrors.slice(0, 12),
  });
});
