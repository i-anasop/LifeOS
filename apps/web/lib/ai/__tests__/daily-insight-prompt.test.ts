// Snapshot + schema tests for AI agent prompts (CLAUDE.md testing reqs).
import { describe, expect, it } from "vitest";
import { buildDailyInsightPrompt } from "../prompts/daily-insight";
import { dailyInsightOutputSchema } from "../schemas";

describe("buildDailyInsightPrompt", () => {
  it("matches the documented template (snapshot)", () => {
    const prompt = buildDailyInsightPrompt({
      todayJson: '{"date":"2026-06-12","dailyScore":90,"mood":"good"}',
      weekSummaryJson: '{"daysLogged":6,"avgDailyScore":81}',
      profileText: null,
    });
    expect(prompt).toMatchSnapshot();
  });

  it("injects all three context blocks", () => {
    const prompt = buildDailyInsightPrompt({
      todayJson: '{"marker":"TODAY_MARKER"}',
      weekSummaryJson: '{"marker":"WEEK_MARKER"}',
      profileText: "PROFILE_MARKER",
    });
    expect(prompt).toContain("TODAY_MARKER");
    expect(prompt).toContain("WEEK_MARKER");
    expect(prompt).toContain("PROFILE_MARKER");
    expect(prompt).not.toContain("{today_json}");
    expect(prompt).not.toContain("{week_summary_json}");
    expect(prompt).not.toContain("{profile_text}");
  });

  it("falls back to a new-user note when no profile exists", () => {
    const prompt = buildDailyInsightPrompt({
      todayJson: "{}",
      weekSummaryJson: "{}",
      profileText: null,
    });
    expect(prompt).toContain("no long-term profile yet");
  });
});

describe("dailyInsightOutputSchema", () => {
  it("accepts a well-formed 2-3 sentence insight", () => {
    const insight =
      "Strong day — all five prayers on time and 135g of protein. Your gym streak is now four days, and your focus score has climbed alongside it.";
    expect(dailyInsightOutputSchema.parse(insight)).toBe(insight);
  });

  it("trims whitespace", () => {
    expect(
      dailyInsightOutputSchema.parse(
        "  A perceptive observation about your week, grounded in your numbers.  ",
      ),
    ).toBe("A perceptive observation about your week, grounded in your numbers.");
  });

  it("rejects too-short and too-long outputs", () => {
    expect(() => dailyInsightOutputSchema.parse("Nice day!")).toThrow();
    expect(() => dailyInsightOutputSchema.parse("x".repeat(700))).toThrow();
  });

  it("rejects rambling many-sentence outputs", () => {
    const rambling = Array(9).fill("This is one more sentence").join(". ") + ".";
    expect(() => dailyInsightOutputSchema.parse(rambling)).toThrow();
  });
});
