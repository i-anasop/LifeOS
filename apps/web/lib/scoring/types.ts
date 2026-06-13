import type {
  CategoryScores,
  DailyEntryInput,
  GymLog,
  Mood,
  PrayerLog,
  UserSettings,
} from "@lifeos/shared-types";

/** Minimal slice of an entry the scoring engine needs. */
export type ScorableEntry = Pick<
  DailyEntryInput,
  | "calories"
  | "proteinG"
  | "mood"
  | "deepWorkMinutes"
  | "studyMinutes"
  | "focusScore"
  | "goalsCompleted"
  | "goalsTotal"
> & {
  prayers: PrayerLog[];
  gym?: GymLog | null;
};

export interface DailyScoreResult {
  /** Weighted composite 0–100, or null when nothing scorable was logged. */
  daily: number | null;
  categories: CategoryScores;
}

export type ScoringWeights = Pick<
  UserSettings,
  | "nutritionWeight"
  | "prayerWeight"
  | "gymWeight"
  | "productivityWeight"
  | "moodWeight"
>;

export type { Mood, UserSettings };
