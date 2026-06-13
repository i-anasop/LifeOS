import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { scoringWeightsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const settings = await getRepo().getSettings(user.id);
  const { nutritionWeight, prayerWeight, gymWeight, productivityWeight, moodWeight } =
    settings;
  return NextResponse.json({
    nutritionWeight,
    prayerWeight,
    gymWeight,
    productivityWeight,
    moodWeight,
  });
});

export const PUT = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const weights = scoringWeightsSchema.parse(await request.json());
  const settings = await getRepo().updateSettings(user.id, weights);
  return NextResponse.json(settings);
});
