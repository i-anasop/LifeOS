import type { DailyEntry } from "@lifeos/shared-types";
import { findJuz, findPage, getSurahMeta, meta, nextAyah } from "quran-meta/hafs";

export interface QuranSurahOption {
  name: string;
  label: string;
}

export interface QuranReadingSequence {
  surahNumber: number;
  surah: string;
  startAyah: number;
  endAyah: number;
  ayahs: number;
  juz: number | null;
  page: number | null;
}

export interface QuranProgressPoint {
  date: string;
  value: number | null;
}

export const QURAN_SURAH_OPTIONS: QuranSurahOption[] = [
  { name: "Al-Fatiha", label: "Al-Fatiha" },
  { name: "Al-Baqarah", label: "Al-Baqarah" },
  { name: "Ali 'Imran", label: "Ali 'Imran" },
  { name: "An-Nisa", label: "An-Nisa" },
  { name: "Al-Ma'idah", label: "Al-Ma'idah" },
  { name: "Al-An'am", label: "Al-An'am" },
  { name: "Al-A'raf", label: "Al-A'raf" },
  { name: "Al-Anfal", label: "Al-Anfal" },
  { name: "At-Tawbah", label: "At-Tawbah" },
  { name: "Yunus", label: "Yunus" },
  { name: "Hud", label: "Hud" },
  { name: "Yusuf", label: "Yusuf" },
  { name: "Ar-Ra'd", label: "Ar-Ra'd" },
  { name: "Ibrahim", label: "Ibrahim" },
  { name: "Al-Hijr", label: "Al-Hijr" },
  { name: "An-Nahl", label: "An-Nahl" },
  { name: "Al-Isra", label: "Al-Isra" },
  { name: "Al-Kahf", label: "Al-Kahf" },
  { name: "Maryam", label: "Maryam" },
  { name: "Ta-Ha", label: "Ta-Ha" },
  { name: "Al-Anbiya", label: "Al-Anbiya" },
  { name: "Al-Hajj", label: "Al-Hajj" },
  { name: "Al-Mu'minun", label: "Al-Mu'minun" },
  { name: "An-Nur", label: "An-Nur" },
  { name: "Al-Furqan", label: "Al-Furqan" },
  { name: "Ash-Shu'ara", label: "Ash-Shu'ara" },
  { name: "An-Naml", label: "An-Naml" },
  { name: "Al-Qasas", label: "Al-Qasas" },
  { name: "Ar-Rum", label: "Ar-Rum" },
  { name: "Luqman", label: "Luqman" },
  { name: "As-Sajdah", label: "As-Sajdah" },
  { name: "Yasin", label: "Yasin" },
  { name: "As-Saffat", label: "As-Saffat" },
  { name: "Sad", label: "Sad" },
  { name: "Az-Zumar", label: "Az-Zumar" },
  { name: "Ghafir", label: "Ghafir" },
  { name: "Fussilat", label: "Fussilat" },
  { name: "Ash-Shura", label: "Ash-Shura" },
  { name: "Az-Zukhruf", label: "Az-Zukhruf" },
  { name: "Ad-Dukhan", label: "Ad-Dukhan" },
  { name: "Al-Jathiyah", label: "Al-Jathiyah" },
  { name: "Al-Ahqaf", label: "Al-Ahqaf" },
  { name: "Muhammad", label: "Muhammad" },
  { name: "Al-Fath", label: "Al-Fath" },
  { name: "Al-Hujurat", label: "Al-Hujurat" },
  { name: "Qaf", label: "Qaf" },
  { name: "Adh-Dhariyat", label: "Adh-Dhariyat" },
  { name: "At-Tur", label: "At-Tur" },
  { name: "An-Najm", label: "An-Najm" },
  { name: "Al-Qamar", label: "Al-Qamar" },
  { name: "Ar-Rahman", label: "Ar-Rahman" },
  { name: "Al-Waqi'ah", label: "Al-Waqi'ah" },
  { name: "Al-Hadid", label: "Al-Hadid" },
  { name: "Al-Mujadila", label: "Al-Mujadila" },
  { name: "Al-Hashr", label: "Al-Hashr" },
  { name: "Al-Mumtahanah", label: "Al-Mumtahanah" },
  { name: "As-Saff", label: "As-Saff" },
  { name: "Al-Jumu'ah", label: "Al-Jumu'ah" },
  { name: "Al-Munafiqun", label: "Al-Munafiqun" },
  { name: "At-Taghabun", label: "At-Taghabun" },
  { name: "At-Talaq", label: "At-Talaq" },
  { name: "At-Tahrim", label: "At-Tahrim" },
  { name: "Al-Mulk", label: "Al-Mulk" },
  { name: "Al-Qalam", label: "Al-Qalam" },
  { name: "Al-Haqqah", label: "Al-Haqqah" },
  { name: "Al-Ma'arij", label: "Al-Ma'arij" },
  { name: "Nuh", label: "Nuh" },
  { name: "Al-Jinn", label: "Al-Jinn" },
  { name: "Al-Muzzammil", label: "Al-Muzzammil" },
  { name: "Al-Muddaththir", label: "Al-Muddaththir" },
  { name: "Al-Qiyamah", label: "Al-Qiyamah" },
  { name: "Al-Insan", label: "Al-Insan" },
  { name: "Al-Mursalat", label: "Al-Mursalat" },
  { name: "An-Naba", label: "An-Naba" },
  { name: "An-Nazi'at", label: "An-Nazi'at" },
  { name: "Abasa", label: "Abasa" },
  { name: "At-Takwir", label: "At-Takwir" },
  { name: "Al-Infitar", label: "Al-Infitar" },
  { name: "Al-Mutaffifin", label: "Al-Mutaffifin" },
  { name: "Al-Inshiqaq", label: "Al-Inshiqaq" },
  { name: "Al-Buruj", label: "Al-Buruj" },
  { name: "At-Tariq", label: "At-Tariq" },
  { name: "Al-A'la", label: "Al-A'la" },
  { name: "Al-Ghashiyah", label: "Al-Ghashiyah" },
  { name: "Al-Fajr", label: "Al-Fajr" },
  { name: "Al-Balad", label: "Al-Balad" },
  { name: "Ash-Shams", label: "Ash-Shams" },
  { name: "Al-Layl", label: "Al-Layl" },
  { name: "Ad-Duha", label: "Ad-Duha" },
  { name: "Ash-Sharh", label: "Ash-Sharh" },
  { name: "At-Tin", label: "At-Tin" },
  { name: "Al-Alaq", label: "Al-Alaq" },
  { name: "Al-Qadr", label: "Al-Qadr" },
  { name: "Al-Bayyinah", label: "Al-Bayyinah" },
  { name: "Az-Zalzalah", label: "Az-Zalzalah" },
  { name: "Al-Adiyat", label: "Al-Adiyat" },
  { name: "Al-Qari'ah", label: "Al-Qari'ah" },
  { name: "At-Takathur", label: "At-Takathur" },
  { name: "Al-Asr", label: "Al-Asr" },
  { name: "Al-Humazah", label: "Al-Humazah" },
  { name: "Al-Fil", label: "Al-Fil" },
  { name: "Quraysh", label: "Quraysh" },
  { name: "Al-Ma'un", label: "Al-Ma'un" },
  { name: "Al-Kawthar", label: "Al-Kawthar" },
  { name: "Al-Kafirun", label: "Al-Kafirun" },
  { name: "An-Nasr", label: "An-Nasr" },
  { name: "Al-Masad", label: "Al-Masad" },
  { name: "Al-Ikhlas", label: "Al-Ikhlas" },
  { name: "Al-Falaq", label: "Al-Falaq" },
  { name: "An-Nas", label: "An-Nas" },
];

export const QURAN_RANGE_PRESETS = [5, 10, 25, 50, 75] as const;

const QURAN_SURAH_INDEX = new Map(
  QURAN_SURAH_OPTIONS.map((surah, index) => [surah.name, index + 1]),
);

export const QURAN_TOTAL_AYAHS = meta.numAyahs;

export function ayahCountForSurah(name: string): number {
  const number = getSurahNumber(name);
  if (!number) return 7;
  return getSurahMeta(number as never).ayahCount;
}

export function getSurahNumber(name: string | null | undefined): number | null {
  if (!name) return null;
  return QURAN_SURAH_INDEX.get(name) ?? null;
}

export function getSurahName(surahNumber: number): string | null {
  return QURAN_SURAH_OPTIONS[surahNumber - 1]?.name ?? null;
}

export function getLatestQuranEntry(entries: DailyEntry[]): DailyEntry | null {
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const entry = entries[index];
    if (
      entry.quranSurah &&
      entry.quranStartAyah != null &&
      entry.quranEndAyah != null
    ) {
      return entry;
    }
  }
  return null;
}

export function getSequentialQuranReading(
  previous: DailyEntry | null,
  preferredAyahs = 75,
): QuranReadingSequence | null {
  // If there's no previous entry, start from the very beginning (Al-Fatiha ayah 1).
  if (!previous) {
    const startSurahNumber = 1;
    const startAyah = 1;
    const surahMeta = getSurahMeta(startSurahNumber as never);
    const endAyah = Math.min(surahMeta.ayahCount, startAyah + Math.max(1, preferredAyahs) - 1);

    return {
      surahNumber: startSurahNumber,
      surah: getSurahName(startSurahNumber) ?? "",
      startAyah,
      endAyah,
      ayahs: endAyah - startAyah + 1,
      juz: findJuz(startSurahNumber as never, startAyah as never),
      page: findPage(startSurahNumber as never, startAyah as never),
    };
  }

  if (
    !previous.quranSurah ||
    previous.quranStartAyah == null ||
    previous.quranEndAyah == null
  ) {
    return null;
  }

  const previousSurahNumber = getSurahNumber(previous.quranSurah);
  if (!previousSurahNumber) return null;

  let nextSurahNumber: number;
  let nextStartAyah: number;
  try {
    const next = nextAyah(
      previousSurahNumber as never,
      previous.quranEndAyah as never,
    );
    nextSurahNumber = next[0];
    nextStartAyah = next[1];
  } catch {
    // A stored reading can sit outside the surah (older imports). Don't crash the diary.
    return null;
  }
  const nextSurahMeta = getSurahMeta(nextSurahNumber as never);
  const endAyah = Math.min(
    nextSurahMeta.ayahCount,
    nextStartAyah + Math.max(1, preferredAyahs) - 1,
  );

  return {
    surahNumber: nextSurahNumber,
    surah: getSurahName(nextSurahNumber) ?? previous.quranSurah,
    startAyah: nextStartAyah,
    endAyah,
    ayahs: endAyah - nextStartAyah + 1,
    juz: findJuz(nextSurahNumber as never, nextStartAyah as never),
    page: findPage(nextSurahNumber as never, nextStartAyah as never),
  };
}

export function getQuranAyahProgress(entries: DailyEntry[]): number {
  return entries.reduce((sum, entry) => sum + (entry.quranAyahs ?? 0), 0);
}

/**
 * Given a starting surah/ayah and a total number of ayahs read, compute the
 * last surah, the start ayah inside that last surah, and the end ayah.
 */
export function computeLastSegment(
  startSurahNumber: number,
  startAyah: number,
  totalAyahs: number,
): {
  lastSurahNumber: number;
  lastStartAyah: number;
  lastEndAyah: number;
} {
  let remaining = Math.max(0, Math.floor(totalAyahs));
  let curSurah = startSurahNumber;
  let curStart = startAyah;

  while (true) {
    const meta = getSurahMeta(curSurah as never);
    const available = meta.ayahCount - curStart + 1;
    if (remaining <= available) {
      return {
        lastSurahNumber: curSurah,
        lastStartAyah: curStart,
        lastEndAyah: curStart + remaining - 1,
      };
    }
    remaining -= available;
    curSurah += 1;
    curStart = 1;
    // guard: if beyond total aya hs, clamp to last ayah of Quran
    if (curSurah > QURAN_SURAH_OPTIONS.length) {
      const last = QURAN_SURAH_OPTIONS.length;
      return {
        lastSurahNumber: last,
        lastStartAyah: getSurahMeta(last as never).ayahCount,
        lastEndAyah: getSurahMeta(last as never).ayahCount,
      };
    }
  }
}

export function buildQuranProgressSeries(
  entries: DailyEntry[],
  dates: string[],
): QuranProgressPoint[] {
  const byDate = new Map<string, DailyEntry[]>();
  for (const entry of entries) {
    const list = byDate.get(entry.entryDate) ?? [];
    list.push(entry);
    byDate.set(entry.entryDate, list);
  }

  const firstDate = dates[0];
  let runningTotal = entries
    .filter((entry) => entry.entryDate < firstDate)
    .reduce((sum, entry) => sum + (entry.quranAyahs ?? 0), 0);

  return dates.map((date) => {
    for (const entry of byDate.get(date) ?? []) {
      runningTotal += entry.quranAyahs ?? 0;
    }

    return {
      date,
      value:
        runningTotal > 0
          ? Math.min(100, Math.round((runningTotal / QURAN_TOTAL_AYAHS) * 100))
          : null,
    };
  });
}

export function validateSequentialQuranReading(
  current: Pick<
    DailyEntry,
    | "quranAyahs"
    | "quranSurah"
    | "quranStartAyah"
    | "quranEndAyah"
    | "quranJuz"
    | "quranPage"
  >,
  previous: DailyEntry | null,
  options?: { allowEdit?: boolean },
): void {
  const { allowEdit = false } = options ?? {};
  const anyFieldSet =
    current.quranAyahs != null ||
    current.quranSurah != null ||
    current.quranStartAyah != null ||
    current.quranEndAyah != null ||
    current.quranJuz != null ||
    current.quranPage != null;

  if (!anyFieldSet) return;

  if (
    !current.quranSurah ||
    current.quranStartAyah == null ||
    current.quranEndAyah == null
  ) {
    throw new Error("Set a Quran surah and ayah range together.");
  }

  const surahNumber = getSurahNumber(current.quranSurah);
  if (!surahNumber) {
    throw new Error("Choose a valid Quran surah.");
  }

  const surahMeta = getSurahMeta(surahNumber as never);
  if (current.quranStartAyah < 1 || current.quranEndAyah < current.quranStartAyah) {
    throw new Error("Quran ayah range must move forward.");
  }
  if (current.quranEndAyah > surahMeta.ayahCount) {
    throw new Error(
      `${current.quranSurah} only has ${surahMeta.ayahCount} ayahs in this riwaya.`,
    );
  }

  const actualAyahs = current.quranEndAyah - current.quranStartAyah + 1;
  if (current.quranAyahs != null && current.quranAyahs !== actualAyahs) {
    throw new Error("Quran ayah count must match the selected range.");
  }

  if (allowEdit) return;

  const expected = getSequentialQuranReading(previous, previous?.quranAyahs ?? 75);
  if (!expected) return;

  if (
    expected.surahNumber !== surahNumber ||
    expected.startAyah !== current.quranStartAyah
  ) {
    throw new Error(
      `Quran must continue from ${expected.surah} ayah ${expected.startAyah}.`,
    );
  }

  if (
    current.quranJuz != null &&
    current.quranJuz !== findJuz(surahNumber as never, current.quranStartAyah as never)
  ) {
    throw new Error("Quran juz must match the selected range.");
  }

  if (
    current.quranPage != null &&
    current.quranPage !== findPage(surahNumber as never, current.quranStartAyah as never)
  ) {
    throw new Error("Quran page must match the selected range.");
  }
}

export function summarizeQuranReading(params: {
  surah?: string | null;
  startAyah?: number | null;
  endAyah?: number | null;
  juz?: number | null;
  page?: number | null;
}): string | null {
  const { surah, startAyah, endAyah, juz, page } = params;
  const pieces: string[] = [];
  if (surah) pieces.push(surah);
  if (startAyah != null && endAyah != null) pieces.push(`ayah ${startAyah}-${endAyah}`);
  else if (startAyah != null) pieces.push(`ayah ${startAyah}`);
  if (juz != null) pieces.push(`juz ${juz}`);
  if (page != null) pieces.push(`page ${page}`);
  if (!pieces.length) return null;
  return pieces.join(" · ");
}

export { findJuz, findPage };
