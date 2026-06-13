/** Pattern Correlation Agent prompt — docs/AI_AGENTS.md Agent 2.
 *  Input: last 30 days of all category data. Output: strict JSON. */

import { withIslamicValues } from "./system";

const TEMPLATE = `You are the pattern-detection layer of LifeOS, a private life-tracking app.
Analyze ONE user's last 30 days of data and find genuine cross-domain
correlations (e.g. protein vs mood, Fajr vs gym, sleep-adjacent patterns).
Only report correlations actually supported by the data — fewer, stronger
findings beat many weak ones. 1 to 4 findings.

Daily data (one row per day): {daily_rows_json}

Respond with ONLY valid JSON, no markdown fences, matching exactly:
{
  "correlations": [
    {
      "factor_a": "string (snake_case factor name)",
      "factor_b": "string (snake_case factor name)",
      "strength": 0.0,
      "direction": "positive" | "negative",
      "narrative": "one specific sentence citing numbers from the data"
    }
  ]
}`;

export function buildCorrelationsPrompt(params: { dailyRowsJson: string }): string {
  return withIslamicValues(
    TEMPLATE.replace("{daily_rows_json}", params.dailyRowsJson),
  );
}
