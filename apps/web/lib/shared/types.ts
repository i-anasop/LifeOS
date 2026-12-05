// LifeOS shared domain types — mirrors docs/DATABASE_SCHEMA.md

export type Mood = "excellent" | "good" | "neutral" | "bad" | "very_bad";

export type PrayerName = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export const PRAYER_NAMES: PrayerName[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export type PrayerStatus = "on_time" | "qaza" | "missed";

export type GymStatus = "completed" | "rest_day" | "missed";

export type GymCategory =
  | "chest"
  | "back"
  | "legs"
  | "shoulders"
  | "arms"
  | "full_body"
  | "custom";

export interface PrayerLog {
  prayerName: PrayerName;
  status: PrayerStatus;
  /** For on_time prayers: was it prayed in congregation (jamaat) with the imam? */
  jamaat?: boolean | null;
  /** For qaza/missed prayers: optional short reason. */
  reason?: string | null;
}

/** Common reasons for a missed/late prayer (for the quick picker). */
export const PRAYER_REASONS = [
  "Overslept",
  "Busy / work",
  "Travelling",
  "Forgot",
  "Laziness",
  "Sick",
  "Other",
] as const;
export type PrayerReason = (typeof PRAYER_REASONS)[number];

export interface GymLog {
  status: GymStatus;
  category?: GymCategory | null;
  customLabel?: string | null;
  durationMinutes?: number | null;
}

/** A daily entry as the client works with it (notes in plaintext client-side only). */
export interface DailyEntry {
  id: string;
  userId: string;
  /** ISO date string YYYY-MM-DD (no time component) */
  entryDate: string;

  // nutrition
  calories?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatsG?: number | null;
  waterMl?: number | null;
  weightKg?: number | null;

  // mood
  mood?: Mood | null;

  /** AES-256-GCM ciphertext, base64. Decrypted only client-side. */
  notesEncrypted?: string | null;

  // productivity
  deepWorkMinutes?: number | null;
  studyMinutes?: number | null;
  focusScore?: number | null;
  goalsCompleted?: number | null;
  goalsTotal?: number | null;

  // learning
  quranAyahs?: number | null;
  quranSurah?: string | null;
  quranStartAyah?: number | null;
  quranEndAyah?: number | null;
  quranJuz?: number | null;
  quranPage?: number | null;
  arabicMinutes?: number | null;
  tajweedMinutes?: number | null;
  aiMinutes?: number | null;
  /** Minutes keyed by the person's learning topics. Legacy columns stay. */
  learningLog?: Record<string, number> | null;

  prayers: PrayerLog[];
  gym?: GymLog | null;

  dailyScore?: number | null;
  createdAt: string;
  updatedAt: string;
}

/** Payload for creating/updating an entry (id/score/server fields omitted). */
export type DailyEntryInput = Omit<
  DailyEntry,
  "id" | "userId" | "dailyScore" | "createdAt" | "updatedAt"
>;

/** Sections a person can show or hide in the daily diary. */
export const DIARY_SECTIONS = [
  "nutrition",
  "mood",
  "quran",
  "productivity",
  "learning",
  "notes",
  "prayers",
  "gym",
] as const;
export type DiarySection = (typeof DIARY_SECTIONS)[number];

export interface CustomTarget {
  name: string;
  unit: string;
  value: number;
}

export interface UserSettings {
  nutritionWeight: number;
  prayerWeight: number;
  gymWeight: number;
  productivityWeight: number;
  moodWeight: number;
  calorieTarget?: number | null;
  proteinTarget?: number | null;
  gymDaysPerWeek?: number | null;
  weightGoalKg?: number | null;
  carbsTarget?: number | null;
  fatsTarget?: number | null;
  waterTargetMl?: number | null;
  /**
   * Null (or omitted) means every section stays visible. An array is an
   * explicit choice and may be shorter — existing rows stay null.
   */
  diarySections?: DiarySection[] | null;
  learningTopics?: string[] | null;
  mainGoal?: string | null;
  customTargets?: CustomTarget[] | null;
}

export const DEFAULT_SETTINGS: UserSettings = {
  nutritionWeight: 0.2,
  prayerWeight: 0.3,
  gymWeight: 0.2,
  productivityWeight: 0.15,
  moodWeight: 0.15,
  calorieTarget: 2500,
  proteinTarget: 120,
  gymDaysPerWeek: 5,
  weightGoalKg: null,
  carbsTarget: null,
  fatsTarget: null,
  waterTargetMl: null,
  diarySections: null,
  learningTopics: null,
  mainGoal: null,
  customTargets: null,
};

export interface CategoryScores {
  nutrition: number | null;
  prayer: number | null;
  gym: number | null;
  productivity: number | null;
  mood: number | null;
}

export interface ScoreBreakdown {
  date: string;
  daily: number | null;
  categories: CategoryScores;
  weights: Pick<
    UserSettings,
    | "nutritionWeight"
    | "prayerWeight"
    | "gymWeight"
    | "productivityWeight"
    | "moodWeight"
  >;
}

export interface PeriodScore {
  periodStart: string;
  periodEnd: string;
  average: number | null;
  /** +2 per consecutive prayer-streak day, capped at +10 — shown separately, not baked in. */
  consistencyBonus: number;
  daysLogged: number;
}

export interface Streaks {
  logging: number;
  prayer: number;
  gym: number;
}

export type InsightType = "daily" | "weekly" | "monthly" | "correlation";

export interface AiInsight {
  id: string;
  insightType: InsightType;
  /** Plaintext only in memory / on client; encrypted at rest. */
  content: string;
  entryDate?: string | null;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  email: string;
  timezone: string;
  encryptionSalt: string;
  /** User-chosen display name (falls back to email prefix in UI). */
  displayName?: string | null;
  /** A single emoji used as the avatar; UI falls back to initials. */
  avatar?: string | null;
  isDemo?: boolean;
}

export interface ProfileUpdate {
  displayName?: string | null;
  avatar?: string | null;
  timezone?: string;
}
