import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { isAiEnabled } from "@/lib/ai/provider";
import { runCorrelationAgent } from "@/lib/ai/agents/correlations";
import { runMonthlyReviewAgent } from "@/lib/ai/agents/monthly-review";
import { runWeeklyReviewAgent } from "@/lib/ai/agents/weekly-review";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/ai/cron?job=weekly|monthly|correlations
 * Background job runner (docs/ARCHITECTURE.md) — wired to Vercel Cron via
 * vercel.json. Authenticated with CRON_SECRET, never a user session.
 * Weekly/monthly agents run here so they never block the UI.
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAiEnabled()) {
    return NextResponse.json({ skipped: "AI not configured" });
  }

  const job = request.nextUrl.searchParams.get("job");
  const repo = getRepo();
  const results: Record<string, string> = {};

  for (const userId of await repo.listUserIds()) {
    const user = await repo.getUserById(userId);
    if (!user) continue;
    try {
      if (job === "weekly") await runWeeklyReviewAgent(user);
      else if (job === "monthly") await runMonthlyReviewAgent(user);
      else if (job === "correlations") await runCorrelationAgent(user);
      else {
        return NextResponse.json({ error: "Unknown job" }, { status: 400 });
      }
      results[userId] = "ok";
    } catch (error) {
      // 422 = not enough data; anything else logged without user content
      results[userId] =
        error instanceof Error ? `skipped: ${error.message}` : "failed";
    }
  }

  return NextResponse.json({ job, results });
});
