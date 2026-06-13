/**
 * Conversational Agent ("Ask LifeOS") — docs/AI_AGENTS.md Agent 5.
 * Input: user query + retrieved memory chunks (RAG via embeddings) +
 * recent data. Responses are ephemeral — never stored (privacy-first).
 */
import type { SessionUser } from "@lifeos/shared-types";
import { embedText, generateText } from "@/lib/ai/provider";
import { buildChatPrompt } from "@/lib/ai/prompts/chat";
import { chatOutputSchema } from "@/lib/ai/schemas";
import { getRepo } from "@/lib/db";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";
import { decryptSummaries, getProfileText, summarizePeriod } from "./shared";

export async function runChatAgent(
  user: SessionUser,
  question: string,
): Promise<string> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);

  // RAG: semantic search over memory summaries; fall back to most recent
  const queryEmbedding = await embedText(question);
  const retrieved = queryEmbedding
    ? await repo.searchMemorySummaries(user.id, queryEmbedding, 4)
    : await repo.getMemorySummaries(user.id, null, 4);
  const memoryChunks = decryptSummaries(user, retrieved)
    .map((c) => `[${c.period}] ${c.text}`)
    .join("\n\n");

  const recent = await repo.getEntries(user.id, shiftDate(today, -13), today);

  const prompt = buildChatPrompt({
    memoryChunks,
    recentJson: JSON.stringify(summarizePeriod(recent)),
    profileText: await getProfileText(user),
    question,
  });

  const raw = await generateText(prompt, { maxOutputTokens: 600, timeoutMs: 20000 });
  return chatOutputSchema.parse(raw);
}
