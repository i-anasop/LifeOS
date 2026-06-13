import type { GymLog } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { gymScore } from "../gym";

describe("gymScore", () => {
  it("returns null when no gym status was logged", () => {
    expect(gymScore(null)).toBeNull();
    expect(gymScore(undefined)).toBeNull();
    expect(gymScore({ status: "" as GymLog["status"] })).toBeNull();
  });

  it("scores 100 for a completed workout", () => {
    expect(gymScore({ status: "completed", category: "chest" })).toBe(100);
  });

  it("scores 100 for a rest day", () => {
    expect(gymScore({ status: "rest_day" })).toBe(100);
  });

  it("scores 0 for a missed workout", () => {
    expect(gymScore({ status: "missed" })).toBe(0);
  });
});
