/** Long-term profile maintenance prompt — docs/ARCHITECTURE.md memory tier 3.
 *  Runs after each weekly review to evolve the single profile document. */

import { withIslamicValues } from "./system";

const TEMPLATE = `You maintain the long-term profile document for ONE user of LifeOS, a
private life-tracking app. The profile is a compact set of durable,
evidence-backed observations about the user's patterns (e.g. "tends to skip
Fajr on weekends; protein intake correlates with gym consistency").

Current profile: {current_profile}
This week's review: {weekly_review}
This week's stats: {week_json}

Rewrite the COMPLETE updated profile as 4-10 short bullet lines starting
with "- ". Keep observations that still hold, refine ones with new evidence,
drop ones the new data contradicts. No preamble, no commentary — output only
the bullet lines. Under 160 words.`;

export function buildProfileUpdatePrompt(params: {
  currentProfile: string | null;
  weeklyReview: string;
  weekJson: string;
}): string {
  return withIslamicValues(
    TEMPLATE.replace(
      "{current_profile}",
      params.currentProfile ?? "(empty — first profile)",
    )
      .replace("{weekly_review}", params.weeklyReview)
      .replace("{week_json}", params.weekJson),
  );
}
