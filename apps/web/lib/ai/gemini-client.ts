/**
 * Gemini provider (docs/AI_AGENTS.md) — Google Gemini free tier, latest
 * Flash model default. The context sent here is ephemeral: decrypted
 * in-memory, never logged, never retained.
 *
 * Self-healing: Google periodically retires models (gemini-2.0-flash and
 * text-embedding-004 are already gone). Rather than break until someone edits
 * an env var, we try a chain of known-good models in order and remember the
 * first that works. Only genuine "model retired / not found" errors trigger
 * a fallback — transient errors (rate limits, outages) still surface so we
 * don't silently burn through every model on a 429.
 */
import { GoogleGenAI } from "@google/genai";
import type { AiProvider, GenerateOptions } from "./provider-types";

let client: GoogleGenAI | null = null;

// Newest → older Flash models. The env var (if set) is always tried first.
const GENERATION_FALLBACKS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-2.0-flash",
  "gemini-2.5-flash-lite",
  "gemini-1.5-flash",
];
const EMBEDDING_FALLBACKS = [
  "gemini-embedding-001",
  "text-embedding-004",
  "embedding-001",
];

// The first model proven to work this process, tried first next time.
let cachedGenModel: string | null = null;
let cachedEmbedModel: string | null = null;

export function geminiModel(): string {
  return process.env.GEMINI_MODEL ?? GENERATION_FALLBACKS[0];
}

/** Build a de-duplicated try-order: cached winner → env preference → fallbacks. */
export function modelCandidates(
  preferred: string | undefined,
  fallbacks: string[],
  cached: string | null,
): string[] {
  return [...new Set([cached, preferred, ...fallbacks].filter(Boolean))] as string[];
}

/** True only for "this model no longer exists" errors — never transient ones. */
export function isModelUnavailableError(error: unknown): boolean {
  const raw = (error instanceof Error ? error.message : String(error)).toLowerCase();
  if (raw.includes("resource_exhausted") || raw.includes("429")) return false; // rate limit
  return (
    raw.includes("not found") ||
    raw.includes("404") ||
    raw.includes("is not supported") ||
    raw.includes("does not exist") ||
    raw.includes("deprecated") ||
    raw.includes("no longer")
  );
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
    const candidates = modelCandidates(
      process.env.GEMINI_MODEL,
      GENERATION_FALLBACKS,
      cachedGenModel,
    );

    let lastError: unknown;
    for (const model of candidates) {
      try {
        const response = await getClient().models.generateContent({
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
        const text = response.text;
        if (!text) {
          throw Object.assign(new Error("AI returned an empty response"), {
            status: 502,
          });
        }
        cachedGenModel = model; // remember the winner for next time
        return text.trim();
      } catch (error) {
        // Model retired → try the next; anything else (rate limit, etc.) stops.
        if (isModelUnavailableError(error)) {
          lastError = error;
          continue;
        }
        throw toFriendlyError(error);
      }
    }
    throw toFriendlyError(lastError);
  },

  /** 768-dim embedding (matches VECTOR(768) in schema), with the same
   *  retirement-resilient fallback chain. Returns null when all fail —
   *  callers (summary storage) tolerate a missing embedding. */
  async embedText(text: string): Promise<number[] | null> {
    const candidates = modelCandidates(
      process.env.GEMINI_EMBEDDING_MODEL,
      EMBEDDING_FALLBACKS,
      cachedEmbedModel,
    );

    for (const model of candidates) {
      try {
        const response = await getClient().models.embedContent({
          model,
          contents: text,
          config: { outputDimensionality: 768 },
        });
        const values = response.embeddings?.[0]?.values;
        if (values && values.length > 0) {
          cachedEmbedModel = model;
          return values;
        }
      } catch (error) {
        if (isModelUnavailableError(error)) continue; // try next model
        return null; // transient — caller stores the summary without an embedding
      }
    }
    return null;
  },
};
