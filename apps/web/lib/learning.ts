import type { DailyEntryInput } from "@lifeos/shared-types";

export const LEARNING_SUGGESTIONS = [
  "Reading",
  "Language",
  "Quran",
  "Focus",
  "Coding",
  "Fitness",
] as const;

export function cleanTopic(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, 32);
}

const LEGACY = {
  arabic: "arabicMinutes",
  tajweed: "tajweedMinutes",
  ai: "aiMinutes",
} as const;

type LegacyKey = (typeof LEGACY)[keyof typeof LEGACY];

export function legacyKeyForTopic(topic: string): LegacyKey | null {
  const key = LEGACY[topic.trim().toLowerCase() as keyof typeof LEGACY];
  return key ?? null;
}

export function minutesForTopic(
  topic: string,
  value: Pick<DailyEntryInput, "learningLog" | "arabicMinutes" | "tajweedMinutes" | "aiMinutes">,
): number | null {
  const logged = value.learningLog?.[topic];
  if (typeof logged === "number") return logged;
  const legacy = legacyKeyForTopic(topic);
  if (!legacy) return null;
  const stored = value[legacy];
  return typeof stored === "number" ? stored : null;
}
