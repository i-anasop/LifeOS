/**
 * Pattern Correlation Agent — docs/AI_AGENTS.md Agent 2.
 * Trigger: nightly cron (or on-demand). Input: last 30 days of all category
 * data (compact rows). Output: structured JSON findings, Zod-validated,
 * stored encrypted as insight_type='correlation'.
 */
import type { SessionUser } from "@lifeos/shared-types";
import { generateText } from "@/lib/ai/provider";
import { buildCorrelationsPrompt } from "@/lib/ai/prompts/correlations";
import {
  correlationsOutputSchema,
  type CorrelationsOutput,
} from "@/lib/ai/schemas";
import { getRepo } from "@/lib/db";
import { decryptForUser, encryptForUser } from "@/lib/encryption/server";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";
import { compactDailyRows } from "./shared";

/** Strips accidental ```json fences before parsing. */
export function parseCorrelationsJson(raw: string): CorrelationsOutput {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return correlationsOutputSchema.parse(JSON.parse(cleaned));
}

export async function runCorrelationAgent(
  user: SessionUser,
): Promise<{ correlations: CorrelationsOutput["correlations"]; cached: boolean }> {
  const repo = getRepo();
  const today = todayInTimezone(user.timezone);

  // One run per day — return today's stored findings if present
  const latest = (await repo.getInsightsByType(user.id, "correlation", 1))[0];
  if (latest && latest.createdAt.slice(0, 10) === today) {
    try {
      const stored = correlationsOutputSchema.parse(
        JSON.parse(decryptForUser(user.id, latest.contentEncrypted)),
      );
      return { correlations: stored.correlations, cached: true };
    } catch {
      // regenerate
    }
  }

  const entries = await repo.getEntries(user.id, shiftDate(today, -29), today);
  if (entries.length < 10) {
    throw Object.assign(
      new Error("Not enough data for correlation analysis (need 10+ days)"),
      { status: 422 },
    );
  }

  const prompt = buildCorrelationsPrompt({
    dailyRowsJson: JSON.stringify(compactDailyRows(entries)),
  });

  const raw = await generateText(prompt, {
    temperature: 0.3, // structured output — keep it grounded
    maxOutputTokens: 800,
    timeoutMs: 20000,
  });
  const output = parseCorrelationsJson(raw);

  await repo.saveInsight(
    user.id,
    "correlation",
    encryptForUser(user.id, JSON.stringify(output)),
  );

  return { correlations: output.correlations, cached: false };
}

/** Latest stored findings (no generation) — for analytics page load. */
export async function getLatestCorrelations(
  user: SessionUser,
): Promise<CorrelationsOutput["correlations"]> {
  const repo = getRepo();
  const latest = (await repo.getInsightsByType(user.id, "correlation", 1))[0];
  if (!latest) return [];
  try {
    return correlationsOutputSchema.parse(
      JSON.parse(decryptForUser(user.id, latest.contentEncrypted)),
    ).correlations;
  } catch {
    return [];
  }
}
