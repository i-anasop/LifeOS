import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { dailyScore } from "@/lib/scoring";
import {
  getLatestQuranEntry,
  validateSequentialQuranReading,
} from "@/lib/quran";
import { dailyEntryInputSchema, dateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** POST /api/entries — create/update an entry; score computed server-side. */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const input = dailyEntryInputSchema.parse(await request.json());

  const repo = getRepo();
  const [existingEntry, previousEntries] = await Promise.all([
    repo.getEntry(user.id, input.entryDate),
    repo.getEntries(
      user.id,
      "1970-01-01",
      new Date(new Date(`${input.entryDate}T00:00:00Z`).getTime() - 86_400_000)
        .toISOString()
        .slice(0, 10),
    ),
  ]);
  validateSequentialQuranReading(input, getLatestQuranEntry(previousEntries), {
    allowEdit: !!existingEntry,
  });

  const settings = await repo.getSettings(user.id);
  const { daily, categories } = dailyScore(
    { ...input, prayers: input.prayers, gym: input.gym },
    settings,
  );
  const entry = await repo.upsertEntry(user.id, input, daily);

  return NextResponse.json({ entry, score: { daily, categories } });
});

/** GET /api/entries?from&to — range query for calendar/analytics. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const params = request.nextUrl.searchParams;
  const from = dateSchema.parse(params.get("from"));
  const to = dateSchema.parse(params.get("to"));

  const entries = await getRepo().getEntries(user.id, from, to);
  return NextResponse.json({ entries });
});
