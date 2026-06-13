import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { isAiEnabled } from "@/lib/ai/provider";
import {
  getExistingInsight,
  runDailyInsightAgent,
} from "@/lib/ai/agents/daily-insight";
import { dailyInsightRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * POST /api/ai/daily-insight — trigger/fetch today's insight.
 * Runs synchronously (client enforces the 3s budget and falls back to the
 * async "Insight generating…" state). notesPlaintext is ephemeral request
 * context — used for the Gemini call only, never persisted or logged.
 */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const { entryDate, notesPlaintext } = dailyInsightRequestSchema.parse(
    await request.json(),
  );

  // Idempotent per entry: re-saving the same day returns the existing insight
  const existing = await getExistingInsight(user, entryDate);
  if (existing) {
    return NextResponse.json({ insight: existing, cached: true });
  }

  if (!isAiEnabled()) {
    return NextResponse.json(
      { error: "AI is not configured — set GEMINI_API_KEY or AI_PROVIDER=ollama" },
      { status: 503 },
    );
  }

  const result = await runDailyInsightAgent(user, entryDate, notesPlaintext);
  return NextResponse.json(result);
});
