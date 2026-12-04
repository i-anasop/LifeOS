"use client";

/**
 * Daily Entry form — docs/UI_DESIGN_SYSTEM.md: single-column accordion
 * category sections, sticky Save button, quick-log toggle (under 30s) vs
 * detailed mode. Notes are encrypted client-side before leaving the device.
 */
import type {
  CategoryScores,
  DailyEntry,
  DailyEntryInput,
  DiarySection,
  Mood,
  UserSettings,
} from "@lifeos/shared-types";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  CopyPlus,
  BookOpen,
  Dumbbell,
  History,
  Loader2,
  LockKeyhole,
  Moon,
  NotebookPen,
  Smile,
  UtensilsCrossed,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { InsightCard } from "@/components/ai/InsightCard";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { decryptText, encryptText } from "@/lib/encryption/client";
import {
  getSequentialQuranReading,
  summarizeQuranReading,
} from "@/lib/quran";
import { useKeyStore } from "@/lib/encryption/key-store";
import { resolveDiarySections } from "@/lib/diary";
import { formatDisplayDate, shiftDate } from "@/lib/utils/dates";
import { CategoryCard } from "./CategoryCard";
import { GymSection } from "./GymSection";
import { LearningSection } from "./LearningSection";
import { MoodSelector } from "./MoodSelector";
import { NutritionSection } from "./NutritionSection";
import { PrayerSection } from "./PrayerSection";
import { ProductivitySection } from "./ProductivitySection";
import { QuranSection } from "./QuranSection";
import { VoiceDictation } from "./VoiceDictation";

interface EntryFormProps {
  date: string;
  initialEntry: DailyEntry | null;
  previousQuranEntry: DailyEntry | null;
  /** true when editing today (vs backfilling a past day) — drives redirect. */
  isToday: boolean;
  /** Null settings mean every section stays visible. */
  diarySections?: UserSettings["diarySections"];
  targets?: Pick<
    UserSettings,
    "calorieTarget" | "proteinTarget" | "carbsTarget" | "fatsTarget" | "waterTargetMl"
  >;
}

/** "today at 3:42 PM" / "Jun 12 at 9:10 AM" style for the last-edited line. */
function formatEditedAt(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return `today at ${time}`;
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })} at ${time}`;
}

function toInput(date: string, entry: DailyEntry | null): DailyEntryInput {
  return {
    entryDate: date,
    calories: entry?.calories ?? null,
    proteinG: entry?.proteinG ?? null,
    carbsG: entry?.carbsG ?? null,
    fatsG: entry?.fatsG ?? null,
    waterMl: entry?.waterMl ?? null,
    weightKg: entry?.weightKg ?? null,
    mood: entry?.mood ?? null,
    notesEncrypted: entry?.notesEncrypted ?? null,
    deepWorkMinutes: entry?.deepWorkMinutes ?? null,
    studyMinutes: entry?.studyMinutes ?? null,
    focusScore: entry?.focusScore ?? null,
    goalsCompleted: entry?.goalsCompleted ?? null,
    goalsTotal: entry?.goalsTotal ?? null,
    quranAyahs: entry?.quranAyahs ?? null,
    quranSurah: entry?.quranSurah ?? null,
    quranStartAyah: entry?.quranStartAyah ?? null,
    quranEndAyah: entry?.quranEndAyah ?? null,
    quranJuz: entry?.quranJuz ?? null,
    quranPage: entry?.quranPage ?? null,
    arabicMinutes: entry?.arabicMinutes ?? null,
    tajweedMinutes: entry?.tajweedMinutes ?? null,
    aiMinutes: entry?.aiMinutes ?? null,
    prayers: entry?.prayers ?? [],
    gym: entry?.gym ?? null,
  };
}

export function EntryForm({
  date,
  initialEntry,
  previousQuranEntry,
  isToday,
  diarySections = null,
  targets,
}: EntryFormProps) {
  const router = useRouter();
  const { key, status: keyStatus } = useKeyStore();

  const [form, setForm] = useState<DailyEntryInput>(() =>
    toInput(date, initialEntry),
  );
  const [notes, setNotes] = useState("");
  const [notesLoaded, setNotesLoaded] = useState(!initialEntry?.notesEncrypted);
  const [detailed, setDetailed] = useState(true);
  const [saving, setSaving] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [copying, setCopying] = useState(false);
  const quranSequence = useMemo(() => {
    if (form.quranSurah || form.quranStartAyah || form.quranEndAyah) return null;
    return getSequentialQuranReading(previousQuranEntry, previousQuranEntry?.quranAyahs ?? 75);
  }, [form.quranEndAyah, form.quranStartAyah, form.quranSurah, previousQuranEntry]);

  async function copyYesterday() {
    setCopying(true);
    try {
      const y = shiftDate(date, -1);
      const response = await fetch(`/api/entries/${y}`);
      const { entry } = (await response.json()) as { entry: DailyEntry | null };
      if (!entry) {
        toast.error("No entry found for the previous day");
        return;
      }
      // copy everything except the (encrypted) notes
      const nextQuran = getSequentialQuranReading(entry, entry.quranAyahs ?? 75);
      setForm({
        ...toInput(date, entry),
        ...(nextQuran
          ? {
              quranAyahs: nextQuran.ayahs,
              quranSurah: nextQuran.surah,
              quranStartAyah: nextQuran.startAyah,
              quranEndAyah: nextQuran.endAyah,
              quranJuz: nextQuran.juz,
              quranPage: nextQuran.page,
            }
          : {}),
        notesEncrypted: null,
      });
      toast.success("Copied the previous day — tweak and save");
    } catch {
      toast.error("Couldn't load the previous day");
    } finally {
      setCopying(false);
    }
  }

  // Decrypt existing notes once the key is available
  useEffect(() => {
    const ciphertext = initialEntry?.notesEncrypted;
    if (!ciphertext || !key || notesLoaded) return;
    decryptText(key, ciphertext)
      .then((plaintext) => {
        setNotes(plaintext);
        setNotesLoaded(true);
      })
      .catch(() => {
        toast.error("Couldn't decrypt notes — wrong passphrase?");
        setNotesLoaded(true);
      });
  }, [initialEntry?.notesEncrypted, key, notesLoaded]);

  const patch = (changes: Partial<DailyEntryInput>) =>
    setForm((prev) => ({ ...prev, ...changes }));

  const summaries = useMemo(() => {
    const onTime = form.prayers.filter((p) => p.status === "on_time").length;
    return {
      nutrition:
        form.calories || form.proteinG
          ? [
              form.calories && `${form.calories} kcal`,
              form.proteinG && `${form.proteinG}g protein`,
            ]
              .filter(Boolean)
              .join(" · ")
          : null,
      prayers: form.prayers.length
        ? `${onTime}/5 on time`
        : null,
      gym: form.gym?.status
        ? form.gym.status === "completed"
          ? `Completed${form.gym.category ? ` · ${form.gym.category.replace("_", " ")}` : ""}`
          : form.gym.status === "rest_day"
            ? "Rest day"
            : "Missed"
        : null,
      mood: form.mood ? form.mood.replace("_", " ") : null,
      quran: summarizeQuranReading({
        surah: form.quranSurah,
        startAyah: form.quranStartAyah,
        endAyah: form.quranEndAyah,
        juz: form.quranJuz,
        page: form.quranPage,
      }),
      productivity:
        form.focusScore || form.goalsTotal
          ? [
              form.focusScore && `focus ${form.focusScore}/10`,
              form.goalsTotal != null &&
                `${form.goalsCompleted ?? 0}/${form.goalsTotal} goals`,
            ]
              .filter(Boolean)
              .join(" · ")
          : null,
      learning:
        form.arabicMinutes || form.tajweedMinutes || form.aiMinutes
          ? [
              form.arabicMinutes != null && `Arabic ${form.arabicMinutes} min`,
              form.tajweedMinutes != null && `Tajweed ${form.tajweedMinutes} min`,
              form.aiMinutes != null && `AI ${form.aiMinutes} min`,
            ]
              .filter(Boolean)
              .join(" · ")
          : null,
      notes: notes ? `${notes.length} characters · encrypted` : null,
    };
  }, [form, notes]);

  async function save() {
    setSaving(true);
    setInsight(null);
    try {
      let notesEncrypted = form.notesEncrypted ?? null;
      if (notes.trim()) {
        if (!key) {
          toast.warning(
            "Notes not saved — set your encryption passphrase in Settings first.",
          );
          notesEncrypted = null;
        } else {
          notesEncrypted = await encryptText(key, notes.trim());
        }
      } else if (notesLoaded) {
        notesEncrypted = null;
      }

      const response = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, notesEncrypted }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Save failed");
      }
      const { score } = (await response.json()) as {
        score: { daily: number | null; categories: CategoryScores };
      };
      toast.success(
        score.daily != null ? `Day saved — score ${score.daily}` : "Day saved",
      );

      // Daily Insight Agent — synchronous with async fallback (CLAUDE.md)
      setInsightLoading(true);
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        const insightResponse = await fetch("/api/ai/daily-insight", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            entryDate: form.entryDate,
            notesPlaintext: notes.trim() || undefined,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (insightResponse.ok) {
          const data = (await insightResponse.json()) as { insight?: string };
          if (data.insight) setInsight(data.insight);
        }
      } catch {
        // timeout or AI disabled — quiet async fallback
      } finally {
        setInsightLoading(false);
      }

      // Take the user somewhere useful after saving (P1): today → dashboard,
      // a backfilled past day → calendar.
      router.push(isToday ? "/dashboard" : "/calendar");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
      setSaving(false);
    }
  }

  const sections = resolveDiarySections(diarySections);
  const show = (id: DiarySection) => sections.includes(id);
  const filledCount = sections.filter((id) => Boolean(summaries[id])).length;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-semibold tracking-[-0.04em]">
            Daily log
          </h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            {formatDisplayDate(date)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#0d6b40]">
            {filledCount} of {sections.length} sections touched
          </p>
          {initialEntry?.updatedAt && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-text-secondary/80">
              <History className="h-3 w-3" />
              Last edited {formatEditedAt(initialEntry.updatedAt)}
            </p>
          )}
        </div>
        <label className="flex items-center gap-2 text-xs text-text-secondary">
          Detailed
          <Switch
            checked={detailed}
            onCheckedChange={setDetailed}
            aria-label="Toggle detailed mode"
          />
        </label>
      </div>

      {/* quick action: clone the previous day */}
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        onClick={copyYesterday}
        disabled={copying || saving}
      >
        {copying ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CopyPlus className="h-4 w-4" />
        )}
        Same as the previous day
      </Button>

      <Accordion
        type="multiple"
        defaultValue={sections.filter((id) => id !== "notes")}
        className="space-y-3"
      >
        {show("nutrition") && (
        <CategoryCard
          value="nutrition"
          title="Nutrition"
          icon={UtensilsCrossed}
          iconClassName="text-accent-success"
          summary={summaries.nutrition}
          filled={!!summaries.nutrition}
        >
          <NutritionSection
            value={form}
            onChange={patch}
            detailed={detailed}
            targets={{
              calories: targets?.calorieTarget,
              proteinG: targets?.proteinTarget,
              carbsG: targets?.carbsTarget,
              fatsG: targets?.fatsTarget,
              waterMl: targets?.waterTargetMl,
            }}
          />
        </CategoryCard>
        )}

        {show("prayers") && (
        <CategoryCard
          value="prayers"
          title="Prayers"
          icon={Moon}
          iconClassName="text-accent-primary"
          summary={summaries.prayers}
          filled={form.prayers.length === 5}
        >
          <PrayerSection
            prayers={form.prayers}
            onChange={(prayers) => patch({ prayers })}
          />
        </CategoryCard>
        )}

        {show("gym") && (
        <CategoryCard
          value="gym"
          title="Gym"
          icon={Dumbbell}
          iconClassName="text-accent-warning"
          summary={summaries.gym}
          filled={!!form.gym?.status}
        >
          <GymSection gym={form.gym ?? null} onChange={(gym) => patch({ gym })} />
        </CategoryCard>
        )}

        {show("mood") && (
        <CategoryCard
          value="mood"
          title="Mood"
          icon={Smile}
          iconClassName="text-accent-danger"
          summary={summaries.mood}
          filled={!!form.mood}
        >
          <MoodSelector
            value={form.mood as Mood | null}
            onChange={(mood) => patch({ mood })}
          />
        </CategoryCard>
        )}

        {show("quran") && (
        <CategoryCard
          value="quran"
          title="Quran"
          icon={BookOpen}
          iconClassName="text-accent-success"
          summary={summaries.quran}
          filled={!!summaries.quran}
        >
          <QuranSection
            value={form}
            onChange={patch}
            sequence={quranSequence}
          />
        </CategoryCard>
        )}

        {show("productivity") && (
        <CategoryCard
          value="productivity"
          title="Productivity"
          icon={Brain}
          iconClassName="text-accent-primary"
          summary={summaries.productivity}
          filled={!!summaries.productivity}
        >
          <ProductivitySection
            value={form}
            onChange={patch}
            detailed={detailed}
          />
        </CategoryCard>
        )}

        {show("learning") && (
        <CategoryCard
          value="learning"
          title="Learning"
          icon={BookOpen}
          iconClassName="text-accent-success"
          summary={summaries.learning}
          filled={!!summaries.learning}
        >
          <LearningSection value={form} onChange={patch} />
        </CategoryCard>
        )}

        {show("notes") && (
          <CategoryCard
            value="notes"
            title="Notes"
            icon={NotebookPen}
            iconClassName="text-text-secondary"
            summary={summaries.notes}
            filled={!!notes}
          >
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <Textarea
                  placeholder="How was your day, really?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={!notesLoaded}
                />
                <VoiceDictation
                  onTranscript={(text) =>
                    setNotes((prev) => (prev ? `${prev} ${text}` : text))
                  }
                />
              </div>
              <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                <LockKeyhole className="h-3 w-3" />
                {keyStatus === "unlocked"
                  ? "End-to-end encrypted before it leaves this device"
                  : "Set an encryption passphrase in Settings to save notes"}
              </p>
            </div>
          </CategoryCard>
        )}
      </Accordion>

      <AnimatePresence>
        {(insight || insightLoading) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <InsightCard content={insight} loading={insightLoading} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky save */}
      <div className="sticky bottom-28 z-30 pt-2">
        <Button
          size="lg"
          className="w-full shadow-glow"
          onClick={save}
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save day"
          )}
        </Button>
      </div>
    </div>
  );
}
