import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { isAiEnabled } from "@/lib/ai/provider";
import { runMonthlyReviewAgent } from "@/lib/ai/agents/monthly-review";
import { getRepo } from "@/lib/db";
import { decryptForUser } from "@/lib/encryption/server";

export const dynamic = "force-dynamic";

/** GET /api/ai/monthly-review — latest stored monthly review. */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const latest = (await getRepo().getMemorySummaries(user.id, "monthly", 1))[0];
  if (!latest) return NextResponse.json({ review: null });
  try {
    return NextResponse.json({
      review: decryptForUser(user.id, latest.summaryEncrypted),
      periodStart: latest.periodStart,
      periodEnd: latest.periodEnd,
      createdAt: latest.createdAt,
    });
  } catch {
    return NextResponse.json({ review: null });
  }
});

/** POST /api/ai/monthly-review — generate (idempotent per period end). */
export const POST = withErrorHandling(async () => {
  const user = await requireUser();
  if (!isAiEnabled()) {
    return NextResponse.json(
      { error: "AI is not configured — set GEMINI_API_KEY or AI_PROVIDER=ollama" },
      { status: 503 },
    );
  }
  return NextResponse.json(await runMonthlyReviewAgent(user));
});
