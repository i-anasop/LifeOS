import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { goalsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const settings = await getRepo().getSettings(user.id);
  return NextResponse.json({
    calorieTarget: settings.calorieTarget,
    proteinTarget: settings.proteinTarget,
    gymDaysPerWeek: settings.gymDaysPerWeek,
    weightGoalKg: settings.weightGoalKg,
    carbsTarget: settings.carbsTarget ?? null,
    fatsTarget: settings.fatsTarget ?? null,
    waterTargetMl: settings.waterTargetMl ?? null,
    diarySections: settings.diarySections ?? null,
    learningTopics: settings.learningTopics ?? null,
    mainGoal: settings.mainGoal ?? null,
    customTargets: settings.customTargets ?? null,
  });
});

export const PUT = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const goals = goalsSchema.parse(await request.json());
  const settings = await getRepo().updateSettings(user.id, goals);
  return NextResponse.json(settings);
});
