import {
  DIARY_SECTIONS,
  type DiarySection,
  type UserSettings,
} from "@lifeos/shared-types";

export interface DiarySectionMeta {
  id: DiarySection;
  label: string;
  hint: string;
}

/** The six Momin named, then the two diary sections the app already had. */
export const DIARY_SECTION_META: DiarySectionMeta[] = [
  { id: "nutrition", label: "Nutrition", hint: "Calories, protein, water" },
  { id: "mood", label: "Mood", hint: "How the day actually felt" },
  { id: "quran", label: "Quran", hint: "What you read" },
  { id: "productivity", label: "Productivity", hint: "Focus and goals" },
  { id: "learning", label: "Learning", hint: "Arabic, tajweed, study" },
  { id: "notes", label: "Notes", hint: "Private, encrypted on device" },
  { id: "prayers", label: "Prayers", hint: "The five daily salah" },
  { id: "gym", label: "Gym", hint: "Training or a rest day" },
];

/** Null keeps every section — existing diaries do not lose a block. */
export function resolveDiarySections(
  value: UserSettings["diarySections"],
): DiarySection[] {
  if (value == null) return [...DIARY_SECTIONS];
  const allowed = new Set<string>(DIARY_SECTIONS);
  return value.filter((section): section is DiarySection => allowed.has(section));
}
