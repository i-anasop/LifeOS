/** Conversational Agent ("Ask LifeOS") prompt — docs/AI_AGENTS.md Agent 5.
 *  Input: user query + retrieved memory chunks (RAG) + recent data. */

import { withIslamicValues } from "./system";

const TEMPLATE = `You are "Ask LifeOS" — the conversational layer of the user's private
life-tracking app. Answer the user's question grounded ONLY in their own
data below. Be specific: cite numbers, dates, and trends. If the data
doesn't cover the question, say so plainly instead of guessing.
Tone: a perceptive friend who knows the user well. 2-6 sentences.

Relevant memory (retrieved summaries): {memory_chunks}
Last 14 days summary: {recent_json}
User's long-term profile: {profile_text}

User's question: {question}`;

export function buildChatPrompt(params: {
  memoryChunks: string;
  recentJson: string;
  profileText: string | null;
  question: string;
}): string {
  return withIslamicValues(
    TEMPLATE.replace("{memory_chunks}", params.memoryChunks || "(none yet)")
      .replace("{recent_json}", params.recentJson)
      .replace(
        "{profile_text}",
        params.profileText ?? "(no long-term profile yet — user is new)",
      )
      .replace("{question}", params.question),
  );
}
