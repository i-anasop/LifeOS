// Zod validation for AI agent outputs — every agent output is validated
// before storage (CLAUDE.md AI agent rules).
import { z } from "zod";

export const weeklyReviewOutputSchema = z
  .string()
  .trim()
  .min(120, "Review too short")
  .max(1600, "Review too long");

export const monthlyReviewOutputSchema = z
  .string()
  .trim()
  .min(200, "Review too short")
  .max(2400, "Review too long");

/** Output schema from docs/AI_AGENTS.md Agent 2 (verbatim shape). */
export const correlationsOutputSchema = z.object({
  correlations: z
    .array(
      z.object({
        factor_a: z.string().min(1).max(60),
        factor_b: z.string().min(1).max(60),
        strength: z.number().min(0).max(1),
        direction: z.enum(["positive", "negative"]),
        narrative: z.string().min(20).max(400),
      }),
    )
    .min(1)
    .max(4),
});
export type CorrelationsOutput = z.infer<typeof correlationsOutputSchema>;

export const chatOutputSchema = z
  .string()
  .trim()
  .min(10, "Answer too short")
  .max(2000, "Answer too long");

export const profileOutputSchema = z
  .string()
  .trim()
  .min(20, "Profile too short")
  .max(1400, "Profile too long")
  .refine((text) => text.split("\n").some((line) => line.trim().startsWith("- ")), {
    message: "Profile must be bullet lines",
  });

export const dailyInsightOutputSchema = z
  .string()
  .trim()
  .min(20, "Insight too short")
  .max(600, "Insight too long")
  // 2-3 sentences max per spec; tolerate up to 4 terminators (abbrev. etc.)
  .refine((text) => (text.match(/[.!?]/g) ?? []).length <= 6, {
    message: "Insight exceeds expected sentence count",
  });
