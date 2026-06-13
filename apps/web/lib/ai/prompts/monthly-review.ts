/** Monthly Review Agent prompt — docs/AI_AGENTS.md Agent 4.
 *  Input: 30-day data + prior monthly summaries (long-term memory chain). */

import { withIslamicValues } from "./system";

const TEMPLATE = `You are the personal intelligence layer of LifeOS, a private life-tracking
app, writing the user's MONTHLY REVIEW — a deep pattern analysis of the last
30 days. Tone: a perceptive friend who has known the user for months.
Reference concrete numbers. Identify life patterns, not just stats. Avoid
generic advice.

This month's summary: {month_json}
Previous monthly reviews (most recent first): {prior_summaries}
Recent weekly reviews: {weekly_summaries}
User's long-term profile: {profile_text}

Keep it SHORT and high-signal — plain text, no markdown headers:
1. 2-3 sentences on the month's arc — what changed, what held (cite numbers).
2. The single strongest cross-domain pattern you see.
3. One theme to focus on next month, with a concrete first step.

Under 130 words total. No filler — every sentence earns its place.`;

export function buildMonthlyReviewPrompt(params: {
  monthJson: string;
  priorSummaries: string;
  weeklySummaries: string;
  profileText: string | null;
}): string {
  return withIslamicValues(
    TEMPLATE.replace("{month_json}", params.monthJson)
      .replace("{prior_summaries}", params.priorSummaries || "(none yet)")
      .replace("{weekly_summaries}", params.weeklySummaries || "(none yet)")
      .replace(
        "{profile_text}",
        params.profileText ?? "(no long-term profile yet — user is new)",
      ),
  );
}
