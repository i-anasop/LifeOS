/**
 * Gemini provider (docs/AI_AGENTS.md) — Google Gemini free tier, latest
 * Flash model default. The context sent here is ephemeral: decrypted
 * in-memory, never logged, never retained.
 */
import { GoogleGenAI } from "@google/genai";
import type { AiProvider, GenerateOptions } from "./provider-types";

let client: GoogleGenAI | null = null;

export function geminiModel(): string {
  return process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
}

function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw Object.assign(new Error("AI features are not configured"), {
        status: 503,
      });
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

/** Maps provider errors to compact, user-safe messages. */
function toFriendlyError(error: unknown): Error {
  const raw = error instanceof Error ? error.message : String(error);
  let status = 502;
  let message = "AI request failed — try again shortly";
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    status = 429;
    message = "AI rate limit reached — try again in a minute";
  } else if (raw.includes("UNAVAILABLE") || raw.includes("503")) {
    status = 503;
    message = "AI service is temporarily unavailable";
  } else if (raw.includes("API key") || raw.includes("PERMISSION_DENIED")) {
    status = 503;
    message = "AI is misconfigured — check GEMINI_API_KEY";
  }
  return Object.assign(new Error(message), { status });
}

export const geminiProvider: AiProvider = {
  name: "gemini",

  isEnabled() {
    return !!process.env.GEMINI_API_KEY;
  },

  async generateText(
    prompt: string,
    { temperature = 0.7, maxOutputTokens = 300, timeoutMs = 10_000 }: GenerateOptions = {},
  ): Promise<string> {
    const model = geminiModel();
    let response;
    try {
      response = await getClient().models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature,
          maxOutputTokens,
          // Gemini rejects deadlines under 10s; the UI's 3s budget is
          // enforced client-side with an async fallback (CLAUDE.md rule)
          httpOptions: { timeout: Math.max(10_000, timeoutMs) },
          // 2.5-series Flash models think by default, which can consume the
          // whole output budget on these short tasks — turn it off
          ...(model.includes("2.5")
            ? { thinkingConfig: { thinkingBudget: 0 } }
            : {}),
        },
      });
    } catch (error) {
      throw toFriendlyError(error);
    }
    const text = response.text;
    if (!text) {
      throw Object.assign(new Error("AI returned an empty response"), {
        status: 502,
      });
    }
    return text.trim();
  },

  /** 768-dim embedding (matches VECTOR(768) in schema). Default model is
   *  gemini-embedding-001 with outputDimensionality=768 — text-embedding-004
   *  from the original spec was retired by Google. */
  async embedText(text: string): Promise<number[] | null> {
    try {
      const response = await getClient().models.embedContent({
        model: process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001",
        contents: text,
        config: { outputDimensionality: 768 },
      });
      const values = response.embeddings?.[0]?.values;
      return values && values.length > 0 ? values : null;
    } catch {
      return null;
    }
  },
};
