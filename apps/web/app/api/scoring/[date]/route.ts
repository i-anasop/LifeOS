import { NextRequest, NextResponse } from "next/server";
import type { ScoreBreakdown } from "@lifeos/shared-types";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { dailyScore } from "@/lib/scoring";
import { dateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** GET /api/scoring/:date — score breakdown for a date. */
export const GET = withErrorHandling(
  async (_request: NextRequest, context: { params: { date: string } }) => {
    const user = await requireUser();
    const date = dateSchema.parse(context.params.date);

    const repo = getRepo();
    const [entry, settings] = await Promise.all([
      repo.getEntry(user.id, date),
      repo.getSettings(user.id),
    ]);

    const result = entry
      ? dailyScore({ ...entry, prayers: entry.prayers, gym: entry.gym }, settings)
      : { daily: null, categories: { nutrition: null, prayer: null, gym: null, productivity: null, mood: null } };

    const breakdown: ScoreBreakdown = {
      date,
      daily: result.daily,
      categories: result.categories,
      weights: {
        nutritionWeight: settings.nutritionWeight,
        prayerWeight: settings.prayerWeight,
        gymWeight: settings.gymWeight,
        productivityWeight: settings.productivityWeight,
        moodWeight: settings.moodWeight,
      },
    };
    return NextResponse.json(breakdown);
  },
);
