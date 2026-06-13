import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { isAiEnabled } from "@/lib/ai/provider";
import {
  getLatestCorrelations,
  runCorrelationAgent,
} from "@/lib/ai/agents/correlations";

export const dynamic = "force-dynamic";

/** GET /api/ai/correlations — latest stored correlation findings. */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  return NextResponse.json({ correlations: await getLatestCorrelations(user) });
});

/** POST /api/ai/correlations — run the agent (once per day). */
export const POST = withErrorHandling(async () => {
  const user = await requireUser();
  if (!isAiEnabled()) {
    return NextResponse.json(
      { error: "AI is not configured — set GEMINI_API_KEY or AI_PROVIDER=ollama" },
      { status: 503 },
    );
  }
  return NextResponse.json(await runCorrelationAgent(user));
});
