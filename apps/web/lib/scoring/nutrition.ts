/**
 * Nutrition score (0–100) — docs/SCORING_ENGINE.md:
 * - Protein hits target (>= goal): +60
 * - Protein within 80–99% of target: +40
 * - Calories within ±10% of target: +40
 * - Calories outside ±20% of target: +10
 * - Sum, capped at 100
 *
 * The spec leaves the 10–20% calorie deviation band unspecified; it earns
 * +25 (partial credit between the two specified bands).
 * Returns null when neither calories nor protein were logged, or when the
 * corresponding targets are not configured.
 */
export function nutritionScore(
  calories: number | null | undefined,
  proteinG: number | null | undefined,
  calorieTarget: number | null | undefined,
  proteinTarget: number | null | undefined,
): number | null {
  const hasProtein =
    proteinG != null && proteinTarget != null && proteinTarget > 0;
  const hasCalories =
    calories != null && calorieTarget != null && calorieTarget > 0;

  if (!hasProtein && !hasCalories) return null;

  let score = 0;

  if (hasProtein) {
    const ratio = proteinG / proteinTarget;
    if (ratio >= 1) score += 60;
    else if (ratio >= 0.8) score += 40;
  }

  if (hasCalories) {
    const deviation = Math.abs(calories - calorieTarget) / calorieTarget;
    if (deviation <= 0.1) score += 40;
    else if (deviation > 0.2) score += 10;
    else score += 25;
  }

  return Math.min(100, score);
}
