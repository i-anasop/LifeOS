import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { isAiEnabled } from "@/lib/ai/provider";
import { runChatAgent } from "@/lib/ai/agents/chat";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  question: z.string().trim().min(2).max(1000),
});

/** POST /api/ai/chat — RAG-grounded conversational query. Ephemeral:
 *  neither question nor answer is persisted. */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  if (!isAiEnabled()) {
    return NextResponse.json(
      { error: "AI is not configured — set GEMINI_API_KEY or AI_PROVIDER=ollama" },
      { status: 503 },
    );
  }
  const { question } = bodySchema.parse(await request.json());
  const answer = await runChatAgent(user, question);
  return NextResponse.json({ answer });
});
