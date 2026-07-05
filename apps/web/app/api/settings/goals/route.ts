import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { goalsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const { calorieTarget, proteinTarget, gymDaysPerWeek, weightGoalKg } =
    await getRepo().getSettings(user.id);
  return NextResponse.json({
    calorieTarget,
    proteinTarget,
    gymDaysPerWeek,
    weightGoalKg,
  });
});

export const PUT = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const goals = goalsSchema.parse(await request.json());
  const settings = await getRepo().updateSettings(user.id, goals);
  return NextResponse.json(settings);
});
