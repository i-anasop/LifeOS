import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { trailingPeriodScore } from "@/lib/services/period-scoring";

export const dynamic = "force-dynamic";

/** GET /api/scoring/monthly — trailing 30-day rollup. */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  return NextResponse.json(await trailingPeriodScore(user, 30));
});
