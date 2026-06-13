import { describe, expect, it } from "vitest";
import { parseCorrelationsJson } from "../agents/correlations";

const valid = JSON.stringify({
  correlations: [
    {
      factor_a: "fajr_on_time",
      factor_b: "gym_completed",
      strength: 0.66,
      direction: "positive",
      narrative:
        "You completed the gym on 9 of 11 days where Fajr was on time, versus 3 of 9 otherwise.",
    },
  ],
});

describe("parseCorrelationsJson", () => {
  it("parses clean JSON", () => {
    expect(parseCorrelationsJson(valid).correlations).toHaveLength(1);
  });

  it("strips markdown code fences the model sometimes adds", () => {
    expect(
      parseCorrelationsJson("```json\n" + valid + "\n```").correlations[0].factor_a,
    ).toBe("fajr_on_time");
    expect(parseCorrelationsJson("```\n" + valid + "\n```")).toBeTruthy();
  });

  it("throws on invalid JSON or schema violations", () => {
    expect(() => parseCorrelationsJson("not json")).toThrow();
    expect(() => parseCorrelationsJson('{"correlations":[]}')).toThrow();
  });
});
