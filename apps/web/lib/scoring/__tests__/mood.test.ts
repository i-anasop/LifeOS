import { describe, expect, it } from "vitest";
import { moodScore } from "../mood";

describe("moodScore", () => {
  it("returns null when mood was not logged", () => {
    expect(moodScore(null)).toBeNull();
    expect(moodScore(undefined)).toBeNull();
  });

  it("maps each mood level to its documented score", () => {
    expect(moodScore("excellent")).toBe(100);
    expect(moodScore("good")).toBe(75);
    expect(moodScore("neutral")).toBe(50);
    expect(moodScore("bad")).toBe(25);
    expect(moodScore("very_bad")).toBe(0);
  });
});
