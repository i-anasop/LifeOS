/**
 * Ollama provider — fully local/offline AI (docs/ROADMAP.md Phase 3,
 * docs/ARCHITECTURE.md self-host option). Talks to the Ollama REST API;
 * nothing ever leaves the machine.
 *
 * Env: AI_PROVIDER=ollama, OLLAMA_BASE_URL (default http://localhost:11434),
 * OLLAMA_MODEL (default llama3.2), OLLAMA_EMBEDDING_MODEL (default
 * nomic-embed-text — 768-dim, matches VECTOR(768)).
 */
import type { AiProvider, GenerateOptions } from "./provider-types";

function baseUrl(): string {
  return (process.env.OLLAMA_BASE_URL ?? "http://localhost:11434").replace(
    /\/$/,
    "",
  );
}

export function ollamaModel(): string {
  return process.env.OLLAMA_MODEL ?? "llama3.2";
}

async function post<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl()}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw Object.assign(
        new Error(`Local AI (Ollama) error — is the model pulled?`),
        { status: 502 },
      );
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof Error && "status" in error) throw error;
    throw Object.assign(
      new Error("Local AI (Ollama) is unreachable — is it running?"),
      { status: 503 },
    );
  } finally {
    clearTimeout(timer);
  }
}

/** Exported for tests. */
export function parseGenerateResponse(payload: { response?: string }): string {
  const text = payload.response?.trim();
  if (!text) {
    throw Object.assign(new Error("Local AI returned an empty response"), {
      status: 502,
    });
  }
  return text;
}

/** Exported for tests — accepts both /api/embed and legacy /api/embeddings shapes. */
export function parseEmbedResponse(payload: {
  embeddings?: number[][];
  embedding?: number[];
}): number[] | null {
  const values = payload.embeddings?.[0] ?? payload.embedding;
  return values && values.length > 0 ? values : null;
}

export const ollamaProvider: AiProvider = {
  name: "ollama",

  isEnabled() {
    // Selected explicitly; the base URL always has a default, so the
    // provider is considered configured whenever it is chosen.
    return true;
  },

  async generateText(
    prompt: string,
    { temperature = 0.7, maxOutputTokens = 300, timeoutMs = 30_000 }: GenerateOptions = {},
  ): Promise<string> {
    const payload = await post<{ response?: string }>(
      "/api/generate",
      {
        model: ollamaModel(),
        prompt,
        stream: false,
        options: { temperature, num_predict: maxOutputTokens },
      },
      // local models are slower than cloud — give them headroom
      Math.max(timeoutMs, 60_000),
    );
    return parseGenerateResponse(payload);
  },

  async embedText(text: string): Promise<number[] | null> {
    try {
      const payload = await post<{ embeddings?: number[][]; embedding?: number[] }>(
        "/api/embed",
        {
          model: process.env.OLLAMA_EMBEDDING_MODEL ?? "nomic-embed-text",
          input: text,
        },
        30_000,
      );
      return parseEmbedResponse(payload);
    } catch {
      return null;
    }
  },
};
