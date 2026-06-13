import { DEFAULT_SETTINGS, type CategoryScores } from "@lifeos/shared-types";
import { gymScore } from "./gym";
import { moodScore } from "./mood";
import { nutritionScore } from "./nutrition";
import { prayerScore } from "./prayer";
import { productivityScore } from "./productivity";
import type { DailyScoreResult, ScorableEntry, UserSettings } from "./types";

/**
 * Daily composite score (0–100) — docs/SCORING_ENGINE.md:
 *   daily = nutrition*0.20 + prayer*0.30 + gym*0.20 + productivity*0.15 + mood*0.15
 * Weights come from user_settings (never hardcoded at call sites); the
 * defaults above are the documented fallbacks.
 *
 * Categories with no logged data are excluded and the remaining weights are
 * renormalized, so an unlogged category neither punishes nor rewards.
 * Returns daily=null when no category is scorable.
 */
export function dailyScore(
  entry: ScorableEntry,
  settings: UserSettings = DEFAULT_SETTINGS,
): DailyScoreResult {
  const categories: CategoryScores = {
    nutrition: nutritionScore(
      entry.calories,
      entry.proteinG,
      settings.calorieTarget,
      settings.proteinTarget,
    ),
    prayer: prayerScore(entry.prayers),
    gym: gymScore(entry.gym),
    productivity: productivityScore(
      entry.goalsCompleted,
      entry.goalsTotal,
      entry.focusScore,
    ),
    mood: moodScore(entry.mood),
  };

  const weights: Record<keyof CategoryScores, number> = {
    nutrition: settings.nutritionWeight,
    prayer: settings.prayerWeight,
    gym: settings.gymWeight,
    productivity: settings.productivityWeight,
    mood: settings.moodWeight,
  };

  let weightedSum = 0;
  let totalWeight = 0;
  for (const key of Object.keys(categories) as (keyof CategoryScores)[]) {
    const score = categories[key];
    if (score != null) {
      weightedSum += score * weights[key];
      totalWeight += weights[key];
    }
  }

  const daily =
    totalWeight > 0
      ? Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)))
      : null;

  return { daily, categories };
}
