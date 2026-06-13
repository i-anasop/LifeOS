import { describe, expect, it } from "vitest";
import { isModelUnavailableError, modelCandidates } from "../gemini-client";

describe("modelCandidates", () => {
  const fallbacks = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.0-flash"];

  it("tries the cached winner first, then preference, then fallbacks", () => {
    expect(
      modelCandidates("gemini-2.5-flash", fallbacks, "gemini-flash-latest"),
    ).toEqual(["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"]);
  });

  it("honors the env preference when nothing is cached", () => {
    expect(modelCandidates("gemini-custom", fallbacks, null)[0]).toBe(
      "gemini-custom",
    );
  });

  it("falls back to the default chain when no preference/cache", () => {
    expect(modelCandidates(undefined, fallbacks, null)).toEqual(fallbacks);
  });

  it("de-duplicates and drops empty values", () => {
    expect(
      modelCandidates("gemini-2.5-flash", fallbacks, "gemini-2.5-flash"),
    ).toEqual(fallbacks);
  });
});

describe("isModelUnavailableError", () => {
  it("treats retirement/not-found errors as recoverable (fall back)", () => {
    for (const msg of [
      "models/gemini-2.0-flash is not found for API version v1beta",
      "404 NOT_FOUND",
      "model is not supported",
      "this model does not exist",
      "gemini-1.0 is deprecated",
      "model no longer available",
    ]) {
      expect(isModelUnavailableError(new Error(msg))).toBe(true);
    }
  });

  it("does NOT fall back on transient errors (rate limit / outage)", () => {
    expect(
      isModelUnavailableError(new Error("RESOURCE_EXHAUSTED 429 quota")),
    ).toBe(false);
    expect(isModelUnavailableError(new Error("503 service overloaded"))).toBe(
      false,
    );
  });
});
