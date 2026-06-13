import type { GymLog } from "@lifeos/shared-types";

/**
 * Gym score (0–100) — docs/SCORING_ENGINE.md:
 * completed = 100, rest day = 100, missed = 0.
 * Returns null when no gym status was logged.
 */
export function gymScore(gym: GymLog | null | undefined): number | null {
  if (!gym || !gym.status) return null;
  return gym.status === "missed" ? 0 : 100;
}
