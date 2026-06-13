/** Weekly Review Agent prompt — docs/AI_AGENTS.md Agent 3.
 *  Input: 7-day data + prior weekly memory summaries. */

import { withIslamicValues } from "./system";

const TEMPLATE = `You are the personal intelligence layer of LifeOS, a private life-tracking
app, writing the user's WEEKLY REVIEW. You analyze ONE user's week and write
a warm, specific, honest narrative — a perceptive friend, not a clinical app.
Reference concrete numbers and day-over-day patterns. Avoid generic advice.

This week's summary: {week_json}
Previous weekly reviews (most recent first): {prior_summaries}
User's long-term profile: {profile_text}

Keep it SHORT and skimmable — plain text, no markdown headers:
1. 2-3 sentences on how the week actually went (cite a number or two).
2. One specific, actionable recommendation for next week.

Under 80 words total. Be warm but concise — no filler.`;

export function buildWeeklyReviewPrompt(params: {
  weekJson: string;
  priorSummaries: string;
  profileText: string | null;
}): string {
  return withIslamicValues(
    TEMPLATE.replace("{week_json}", params.weekJson)
      .replace("{prior_summaries}", params.priorSummaries || "(none yet)")
      .replace(
        "{profile_text}",
        params.profileText ?? "(no long-term profile yet — user is new)",
      ),
  );
}
