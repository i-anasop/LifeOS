/**
 * Productivity score (0–100) — docs/SCORING_ENGINE.md:
 *   (goals_completed / goals_total) * 60 + (focus_score / 10) * 40
 * Returns null when neither goals nor focus were logged.
 * If only one component is present, the other contributes 0 (per formula).
 * goals_completed is clamped to goals_total so over-reporting can't exceed 60.
 */
export function productivityScore(
  goalsCompleted: number | null | undefined,
  goalsTotal: number | null | undefined,
  focusScore: number | null | undefined,
): number | null {
  const hasGoals =
    goalsCompleted != null && goalsTotal != null && goalsTotal > 0;
  const hasFocus = focusScore != null && focusScore >= 1 && focusScore <= 10;

  if (!hasGoals && !hasFocus) return null;

  let score = 0;
  if (hasGoals) {
    const ratio = Math.min(1, Math.max(0, goalsCompleted / goalsTotal));
    score += ratio * 60;
  }
  if (hasFocus) {
    score += (focusScore / 10) * 40;
  }
  return Math.min(100, Math.round(score));
}
