// LifeOS scoring engine — single source of truth (docs/SCORING_ENGINE.md).
// All score computation happens server-side through these functions.
export { dailyScore } from "./daily";
export { gymScore } from "./gym";
export { moodScore } from "./mood";
export { nutritionScore } from "./nutrition";
export { consistencyBonus, periodScore } from "./period";
export { isPrayerStreakDay, prayerScore } from "./prayer";
export { productivityScore } from "./productivity";
export { computeStreaks, type StreakDay } from "./streaks";
export type { DailyScoreResult, ScorableEntry, ScoringWeights } from "./types";
