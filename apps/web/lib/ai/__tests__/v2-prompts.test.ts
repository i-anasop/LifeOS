// Snapshot + schema validation for V2 agent prompts (CLAUDE.md testing reqs).
import { describe, expect, it } from "vitest";
import { buildChatPrompt } from "../prompts/chat";
import { buildCorrelationsPrompt } from "../prompts/correlations";
import { buildMonthlyReviewPrompt } from "../prompts/monthly-review";
import { buildProfileUpdatePrompt } from "../prompts/profile-update";
import { buildWeeklyReviewPrompt } from "../prompts/weekly-review";
import {
  chatOutputSchema,
  correlationsOutputSchema,
  monthlyReviewOutputSchema,
  profileOutputSchema,
  weeklyReviewOutputSchema,
} from "../schemas";

describe("V2 prompt templates (snapshots)", () => {
  it("weekly review", () => {
    expect(
      buildWeeklyReviewPrompt({
        weekJson: '{"daysLogged":6,"avgDailyScore":81}',
        priorSummaries: "[2026-05-30 → 2026-06-05 (weekly)] Solid week.",
        profileText: "- Tends to skip Fajr on weekends",
      }),
    ).toMatchSnapshot();
  });

  it("monthly review", () => {
    expect(
      buildMonthlyReviewPrompt({
        monthJson: '{"daysLogged":27,"avgDailyScore":78}',
        priorSummaries: "",
        weeklySummaries: "[w1] Good. [w2] Better.",
        profileText: null,
      }),
    ).toMatchSnapshot();
  });

  it("correlations", () => {
    expect(
      buildCorrelationsPrompt({ dailyRowsJson: '[{"date":"2026-06-01"}]' }),
    ).toMatchSnapshot();
  });

  it("chat", () => {
    expect(
      buildChatPrompt({
        memoryChunks: "",
        recentJson: '{"daysLogged":12}',
        profileText: null,
        question: "How is my gym consistency?",
      }),
    ).toMatchSnapshot();
  });

  it("profile update", () => {
    expect(
      buildProfileUpdatePrompt({
        currentProfile: null,
        weeklyReview: "A strong week overall.",
        weekJson: '{"avgDailyScore":82}',
      }),
    ).toMatchSnapshot();
  });

  it("placeholders are always substituted", () => {
    const prompts = [
      buildWeeklyReviewPrompt({ weekJson: "{}", priorSummaries: "", profileText: null }),
      buildMonthlyReviewPrompt({
        monthJson: "{}",
        priorSummaries: "",
        weeklySummaries: "",
        profileText: null,
      }),
      buildCorrelationsPrompt({ dailyRowsJson: "[]" }),
      buildChatPrompt({ memoryChunks: "", recentJson: "{}", profileText: null, question: "q?" }),
      buildProfileUpdatePrompt({ currentProfile: null, weeklyReview: "r", weekJson: "{}" }),
    ];
    for (const prompt of prompts) {
      expect(prompt).not.toMatch(/\{[a-z_]+\}/);
    }
  });
});

describe("V2 output schemas", () => {
  it("validates a correlation payload (docs/AI_AGENTS.md shape)", () => {
    const payload = {
      correlations: [
        {
          factor_a: "protein_intake",
          factor_b: "mood",
          strength: 0.74,
          direction: "positive",
          narrative:
            "On days protein exceeds 120g, mood is rated good or higher 85% of the time, versus 40% on lower-protein days.",
        },
      ],
    };
    expect(correlationsOutputSchema.parse(payload)).toEqual(payload);
  });

  it("rejects malformed correlation payloads", () => {
    expect(() =>
      correlationsOutputSchema.parse({ correlations: [] }),
    ).toThrow();
    expect(() =>
      correlationsOutputSchema.parse({
        correlations: [
          {
            factor_a: "a",
            factor_b: "b",
            strength: 1.4, // out of range
            direction: "positive",
            narrative: "x".repeat(30),
          },
        ],
      }),
    ).toThrow();
  });

  it("validates review/chat/profile text bounds", () => {
    expect(weeklyReviewOutputSchema.parse("w".repeat(200))).toHaveLength(200);
    expect(() => weeklyReviewOutputSchema.parse("too short")).toThrow();
    expect(monthlyReviewOutputSchema.parse("m".repeat(300))).toHaveLength(300);
    expect(chatOutputSchema.parse("A grounded answer about your data.")).toBeTruthy();
    expect(
      profileOutputSchema.parse("- skips Fajr on weekends\n- protein tracks gym"),
    ).toContain("- skips Fajr");
    expect(() => profileOutputSchema.parse("no bullets here, just prose text")).toThrow();
  });
});
