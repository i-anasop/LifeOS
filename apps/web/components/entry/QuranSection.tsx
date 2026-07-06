"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Minus, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  QURAN_RANGE_PRESETS,
  QURAN_SURAH_OPTIONS,
  type QuranReadingSequence,
  summarizeQuranReading,
  computeLastSegment,
  getSurahName,
  findJuz,
  findPage,
} from "@/lib/quran";
import { cn } from "@/lib/utils/cn";

type QuranFields = Pick<
  DailyEntryInput,
  | "quranAyahs"
  | "quranSurah"
  | "quranStartAyah"
  | "quranEndAyah"
  | "quranJuz"
  | "quranPage"
>;

interface QuranSectionProps {
  value: QuranFields;
  onChange: (patch: Partial<QuranFields>) => void;
  sequence: QuranReadingSequence | null;
}

function parseIntOrNull(raw: string): number | null {
  return raw.trim() ? Number(raw) : null;
}

export function QuranSection({ value, onChange, sequence }: QuranSectionProps) {
  const didSeedSequence = useRef(false);

  useEffect(() => {
    if (!sequence || didSeedSequence.current) return;
    // If any quran fields are already set (editing an existing entry), do not override.
    if (
      value.quranSurah != null ||
      value.quranStartAyah != null ||
      value.quranEndAyah != null
    ) {
      didSeedSequence.current = true;
      return;
    }

    // Seed the form with the next sequential reading (including initial start at Al-Fatiha).
    onChange({
      quranAyahs: sequence.ayahs,
      quranSurah: sequence.surah,
      quranStartAyah: sequence.startAyah,
      quranEndAyah: sequence.endAyah,
      quranJuz: sequence.juz,
      quranPage: sequence.page,
    });
    didSeedSequence.current = true;
  }, [onChange, sequence, value.quranEndAyah, value.quranStartAyah, value.quranSurah]);

  const setField = (key: keyof QuranFields, next: string | number | null) => {
    // Disallow editing surah/start/juz/page while sequence is active — the system
    // controls those to enforce sequential reading.
    if (sequence && (key === "quranSurah" || key === "quranStartAyah" || key === "quranJuz" || key === "quranPage")) {
      return;
    }
    onChange({ [key]: next === "" ? null : next } as Partial<QuranFields>);
  };

  // Compute and set the final segment (last surah/start/end) from a total ayahs count
  const setTotalAyahs = (total: number | null) => {
    if (total == null) {
      onChange({
        quranAyahs: null,
        quranSurah: null,
        quranStartAyah: null,
        quranEndAyah: null,
        quranJuz: null,
        quranPage: null,
      });
      return;
    }

    if (!sequence) {
      // If there's no sequence (editing existing entry), fallback to naive behavior
      onChange({ quranAyahs: total });
      return;
    }

    const result = computeLastSegment(sequence.surahNumber, sequence.startAyah, total);
    const lastSurahName = getSurahName(result.lastSurahNumber) ?? null;
    onChange({
      quranAyahs: total,
      quranSurah: lastSurahName,
      quranStartAyah: result.lastStartAyah,
      quranEndAyah: result.lastEndAyah,
      quranJuz: result.lastSurahNumber ? findJuz(result.lastSurahNumber as never, result.lastStartAyah as never) : null,
      quranPage: result.lastSurahNumber ? findPage(result.lastSurahNumber as never, result.lastStartAyah as never) : null,
    });
  };

  const adjustTotal = (delta: number) => {
    const current = value.quranAyahs ?? sequence?.ayahs ?? 0;
    const next = Math.max(0, current + delta);
    setTotalAyahs(next === 0 ? null : next);
  };

  const readingSummary = summarizeQuranReading({
    surah: value.quranSurah,
    startAyah: value.quranStartAyah,
    endAyah: value.quranEndAyah,
    juz: value.quranJuz,
    page: value.quranPage,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {QURAN_RANGE_PRESETS.map((count) => (
          <Button
            key={count}
            type="button"
            variant="secondary"
            size="sm"
            className={cn("h-8 text-xs", count === 75 && "text-accent-primary")}
            onClick={() => setTotalAyahs(count)}
          >
            {count} ayahs
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 text-xs"
          onClick={() => (sequence ? setTotalAyahs(sequence.ayahs) : setTotalAyahs(null))}
        >
          Reset
        </Button>
      </div>

      {sequence && (
        <div className="rounded-lg border border-accent-success/30 bg-accent-success/8 px-3 py-2 text-xs text-text-secondary">
          Continue from the last reading. You cannot go back, so LifeOS keeps the surah and start ayah locked.
        </div>
      )}

      <div className="space-y-3 rounded-lg border border-border bg-surface-elevated/20 p-4">
        <div>
          <Label htmlFor="quran-surah" className="mb-2 block">
            Surah
          </Label>
          <Input
            id="quran-surah"
            list="quran-surah-options"
            placeholder="Al-Baqarah"
            value={value.quranSurah ?? ""}
            readOnly={!!sequence}
            onChange={(e) => setField("quranSurah", e.target.value || null)}
          />
          <datalist id="quran-surah-options">
            {QURAN_SURAH_OPTIONS.map((surah) => (
              <option key={surah.name} value={surah.label} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="quran-juz" className="mb-2 block">
              Juz
            </Label>
            <Input
              id="quran-juz"
              type="number"
              min={1}
              max={30}
              inputMode="numeric"
              placeholder="1"
              value={value.quranJuz ?? ""}
                readOnly={!!sequence}
              onChange={(e) => setField("quranJuz", parseIntOrNull(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="quran-page" className="mb-2 block">
              Page
            </Label>
            <Input
              id="quran-page"
              type="number"
              min={1}
              max={604}
              inputMode="numeric"
              placeholder="1"
              value={value.quranPage ?? ""}
                readOnly={!!sequence}
              onChange={(e) => setField("quranPage", parseIntOrNull(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="mb-2 block">Start from</Label>
            <div className="text-sm text-text-secondary">
              {sequence ? (
                <div>
                  <div className="font-medium text-text-primary">{sequence.surah}</div>
                  <div>ayah {sequence.startAyah}</div>
                </div>
              ) : (
                <div className="text-xs">(manual entry)</div>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="quran-total" className="mb-2 block">
              Total ayahs read
            </Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-9 w-9"
                onClick={() => adjustTotal(-1)}
                disabled={(value.quranAyahs ?? sequence?.ayahs ?? 0) <= 1}
                aria-label="Decrease total ayahs"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id="quran-total"
                type="number"
                min={1}
                inputMode="numeric"
                placeholder="75"
                value={value.quranAyahs ?? ""}
                onChange={(e) => {
                  const next = parseIntOrNull(e.target.value);
                  setTotalAyahs(next);
                }}
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-9 w-9"
                onClick={() => adjustTotal(1)}
                aria-label="Increase total ayahs"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {readingSummary && (
          <div className="rounded-md bg-surface px-3 py-2 text-xs text-text-secondary">
            Reading: <span className="font-medium text-text-primary">{readingSummary}</span>
            {value.quranAyahs != null && (
              <span className="ml-2 inline-flex rounded-full bg-accent-primary/10 px-2 py-0.5 font-medium text-accent-primary">
                {value.quranAyahs} ayahs
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}