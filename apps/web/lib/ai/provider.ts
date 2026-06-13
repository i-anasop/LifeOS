/**
 * AI provider selection — AI_PROVIDER env: "gemini" (cloud, default) or
 * "ollama" (fully local/offline). Agents and routes import from here and
 * stay provider-agnostic.
 */
import { geminiProvider } from "./gemini-client";
import { ollamaProvider } from "./ollama-client";
import type { AiProvider, GenerateOptions } from "./provider-types";

export type { AiProvider, GenerateOptions } from "./provider-types";

export function getAiProvider(
  env: NodeJS.ProcessEnv = process.env,
): AiProvider {
  if (env.AI_PROVIDER === "ollama") return ollamaProvider;
  return geminiProvider;
}

export function aiProviderName(): string {
  return getAiProvider().name;
}

export function isAiEnabled(): boolean {
  return getAiProvider().isEnabled();
}

export function generateText(
  prompt: string,
  options?: GenerateOptions,
): Promise<string> {
  return getAiProvider().generateText(prompt, options);
}

export function embedText(text: string): Promise<number[] | null> {
  return getAiProvider().embedText(text);
}
