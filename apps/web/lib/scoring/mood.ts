import type { Mood } from "@lifeos/shared-types";

/**
 * Mood score (0–100) — docs/SCORING_ENGINE.md:
 * excellent = 100, good = 75, neutral = 50, bad = 25, very_bad = 0.
 * Returns null when mood was not logged.
 */
const MOOD_SCORES: Record<Mood, number> = {
  excellent: 100,
  good: 75,
  neutral: 50,
  bad: 25,
  very_bad: 0,
};

export function moodScore(mood: Mood | null | undefined): number | null {
  if (!mood) return null;
  return MOOD_SCORES[mood];
}
