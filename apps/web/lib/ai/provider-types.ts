/** AI provider abstraction — docs/PRD.md privacy controls: "AI provider
 *  selection (local vs cloud LLM)". Implementations: Gemini (cloud, default)
 *  and Ollama (fully local/offline, docs/ROADMAP.md Phase 3). */

export interface GenerateOptions {
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export interface AiProvider {
  /** Short id surfaced in Settings ("gemini" | "ollama"). */
  readonly name: string;
  isEnabled(): boolean;
  generateText(prompt: string, options?: GenerateOptions): Promise<string>;
  /** 768-dim embedding, or null when unavailable (callers must tolerate). */
  embedText(text: string): Promise<number[] | null>;
}
