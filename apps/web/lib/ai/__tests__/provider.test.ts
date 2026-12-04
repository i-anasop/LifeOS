import { describe, expect, it } from "vitest";
import {
  parseEmbedResponse,
  parseGenerateResponse,
} from "../ollama-client";
import { getAiProvider } from "../provider";

describe("getAiProvider", () => {
  it("defaults to gemini", () => {
    expect(getAiProvider({} as unknown as NodeJS.ProcessEnv).name).toBe("gemini");
    expect(
      getAiProvider({ AI_PROVIDER: "gemini" } as unknown as NodeJS.ProcessEnv).name,
    ).toBe("gemini");
  });

  it("selects ollama when AI_PROVIDER=ollama", () => {
    expect(
      getAiProvider({ AI_PROVIDER: "ollama" } as unknown as NodeJS.ProcessEnv).name,
    ).toBe("ollama");
  });

  it("falls back to gemini for unknown values", () => {
    expect(
      getAiProvider({ AI_PROVIDER: "openai" } as unknown as NodeJS.ProcessEnv).name,
    ).toBe("gemini");
  });
});

describe("ollama response parsing", () => {
  it("extracts and trims generated text", () => {
    expect(parseGenerateResponse({ response: "  hello there  " })).toBe(
      "hello there",
    );
  });

  it("throws on empty generations", () => {
    expect(() => parseGenerateResponse({})).toThrow("empty response");
    expect(() => parseGenerateResponse({ response: "   " })).toThrow();
  });

  it("accepts the modern /api/embed shape", () => {
    expect(parseEmbedResponse({ embeddings: [[0.1, 0.2]] })).toEqual([0.1, 0.2]);
  });

  it("accepts the legacy /api/embeddings shape", () => {
    expect(parseEmbedResponse({ embedding: [0.3, 0.4] })).toEqual([0.3, 0.4]);
  });

  it("returns null for missing or empty embeddings", () => {
    expect(parseEmbedResponse({})).toBeNull();
    expect(parseEmbedResponse({ embeddings: [[]] })).toBeNull();
  });
});
