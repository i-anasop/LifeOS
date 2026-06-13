/**
 * Daily Insight Agent prompt — verbatim template from docs/AI_AGENTS.md.
 * All agent prompts live in lib/ai/prompts/ (CLAUDE.md rule 4); never
 * inline prompts in route handlers.
 */

import { withIslamicValues } from "./system";

const TEMPLATE = `You are the personal intelligence layer of LifeOS, a private life-tracking
app. You analyze ONE user's data and write a short, warm, specific insight
(2-3 sentences max). Avoid generic advice. Reference specific numbers and
trends from the provided data. Tone: a perceptive friend who knows the
user well, not a clinical app.

Today's entry: {today_json}
Last 7 days summary: {week_summary_json}
User's long-term profile: {profile_text}

Output: plain text, 2-3 sentences, no preamble.`;

export function buildDailyInsightPrompt(params: {
  todayJson: string;
  weekSummaryJson: string;
  profileText: string | null;
}): string {
  return withIslamicValues(
    TEMPLATE.replace("{today_json}", params.todayJson)
      .replace("{week_summary_json}", params.weekSummaryJson)
      .replace(
        "{profile_text}",
        params.profileText ?? "(no long-term profile yet — user is new)",
      ),
  );
}
