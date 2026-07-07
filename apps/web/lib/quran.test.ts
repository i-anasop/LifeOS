import type { DailyEntry } from "@lifeos/shared-types";
import { describe, expect, it } from "vitest";
import { validateSequentialQuranReading } from "./quran";

function makeEntry(overrides: Partial<DailyEntry> = {}): DailyEntry {
  return {
    id: "entry-1",
    userId: "user-1",
    entryDate: "2024-01-01",
    prayers: [],
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("validateSequentialQuranReading", () => {
  it("allows editing an existing entry even when the Quran range differs from the next automatic sequence", () => {
    const previous = makeEntry({
      quranSurah: "Al-Fatiha",
      quranStartAyah: 1,
      quranEndAyah: 7,
      quranAyahs: 7,
    });

    const current = {
      quranAyahs: 10,
      quranSurah: "Al-Baqarah",
      quranStartAyah: 1,
      quranEndAyah: 10,
      quranJuz: 1,
      quranPage: 1,
    };

    expect(() =>
      validateSequentialQuranReading(current, previous, { allowEdit: true }),
    ).not.toThrow();
  });
});
