// Zod schemas for every API boundary — CLAUDE.md code conventions.
import { DIARY_SECTIONS } from "@lifeos/shared-types";
import { z } from "zod";

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

export const prayerLogSchema = z.object({
  prayerName: z.enum(["fajr", "dhuhr", "asr", "maghrib", "isha"]),
  status: z.enum(["on_time", "qaza", "missed"]),
  jamaat: z.boolean().nullish(),
  reason: z.string().trim().max(200).nullish(),
});

export const gymLogSchema = z.object({
  status: z.enum(["completed", "rest_day", "missed"]),
  category: z
    .enum(["chest", "back", "legs", "shoulders", "arms", "full_body", "custom"])
    .nullish(),
  customLabel: z.string().max(60).nullish(),
  durationMinutes: z.number().int().min(0).max(600).nullish(),
});

export const dailyEntryInputSchema = z.object({
  entryDate: dateSchema,
  calories: z.number().int().min(0).max(20000).nullish(),
  proteinG: z.number().int().min(0).max(1000).nullish(),
  carbsG: z.number().int().min(0).max(2000).nullish(),
  fatsG: z.number().int().min(0).max(1000).nullish(),
  waterMl: z.number().int().min(0).max(20000).nullish(),
  weightKg: z.number().min(0).max(500).nullish(),
  mood: z.enum(["excellent", "good", "neutral", "bad", "very_bad"]).nullish(),
  notesEncrypted: z.string().max(100_000).nullish(),
  deepWorkMinutes: z.number().int().min(0).max(1440).nullish(),
  studyMinutes: z.number().int().min(0).max(1440).nullish(),
  focusScore: z.number().int().min(1).max(10).nullish(),
  goalsCompleted: z.number().int().min(0).max(100).nullish(),
  goalsTotal: z.number().int().min(0).max(100).nullish(),
  quranAyahs: z.number().int().min(0).max(1000).nullish(),
  quranSurah: z.string().trim().max(80).nullish(),
  quranStartAyah: z.number().int().min(1).max(286).nullish(),
  quranEndAyah: z.number().int().min(1).max(286).nullish(),
  quranJuz: z.number().int().min(1).max(30).nullish(),
  quranPage: z.number().int().min(1).max(604).nullish(),
  arabicMinutes: z.number().int().min(0).max(1440).nullish(),
  tajweedMinutes: z.number().int().min(0).max(1440).nullish(),
  aiMinutes: z.number().int().min(0).max(1440).nullish(),
  learningLog: z.record(z.string().max(32), z.number().int().min(0).max(1440)).nullish(),
  prayers: z.array(prayerLogSchema).max(5).default([]),
  gym: gymLogSchema.nullish(),
});

export const scoringWeightsSchema = z
  .object({
    nutritionWeight: z.number().min(0).max(1),
    prayerWeight: z.number().min(0).max(1),
    gymWeight: z.number().min(0).max(1),
    productivityWeight: z.number().min(0).max(1),
    moodWeight: z.number().min(0).max(1),
  })
  .refine(
    (w) =>
      Math.abs(
        w.nutritionWeight +
          w.prayerWeight +
          w.gymWeight +
          w.productivityWeight +
          w.moodWeight -
          1,
      ) < 0.01,
    { message: "Weights must sum to 1.0" },
  );

export const goalsSchema = z.object({
  calorieTarget: z.number().int().min(500).max(10000).nullish(),
  proteinTarget: z.number().int().min(10).max(500).nullish(),
  gymDaysPerWeek: z.number().int().min(0).max(7).nullish(),
  weightGoalKg: z.number().min(20).max(500).nullish(),
  carbsTarget: z.number().int().min(0).max(2000).nullish(),
  fatsTarget: z.number().int().min(0).max(1000).nullish(),
  waterTargetMl: z.number().int().min(0).max(10000).nullish(),
  diarySections: z.array(z.enum(DIARY_SECTIONS)).max(DIARY_SECTIONS.length).nullish(),
  learningTopics: z.array(z.string().trim().min(1).max(32)).max(12).nullish(),
  mainGoal: z.string().trim().max(160).nullish(),
  customTargets: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(32),
        unit: z.string().trim().max(16),
        value: z.number().min(0).max(100000),
      }),
    )
    .max(8)
    .nullish(),
});

export const feedbackSchema = z.object({
  message: z.string().trim().min(2).max(2000),
  page: z.string().trim().max(120).nullish(),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(4000),
  /** Empty or omitted means everyone. Otherwise only these user ids. */
  audienceUserIds: z.array(z.string().uuid()).max(500).optional(),
});

export const emailSchema = z.object({
  email: z.string().email().max(254),
});

export const aboutSchema = z.object({
  about: z.string().max(4000),
});

export const profileSchema = z.object({
  displayName: z.string().trim().max(40).nullish(),
  // a profile photo as a resized data URL (client crops to ~256px JPEG, well
  // under this cap) — or null to clear it
  avatar: z
    .string()
    .max(700_000)
    .refine((v) => v === "" || v.startsWith("data:image/"), {
      message: "Avatar must be an image",
    })
    .nullish(),
  timezone: z.string().min(1).max(64).optional(),
});

/** Ephemeral context the client sends for daily insight generation.
 *  Notes arrive as plaintext here (decrypted client-side), are used for the
 *  single Gemini call, and are NEVER persisted or logged. */
export const dailyInsightRequestSchema = z.object({
  entryDate: dateSchema,
  notesPlaintext: z.string().max(10_000).optional(),
});
