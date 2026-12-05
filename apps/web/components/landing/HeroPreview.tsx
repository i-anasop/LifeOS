"use client";

import { useEffect, useMemo, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const MOODS = ["Bright", "Settled", "Quiet", "Heavy"] as const;

const DAYS = [
  {
    id: "Fri",
    score: 81,
    line: "Fajr on time, protein met, and a long stretch of focus.",
    kcal: 2320,
    protein: 128,
    mood: "Settled" as (typeof MOODS)[number],
    prayers: [true, true, true, true, true],
  },
  {
    id: "Sat",
    score: 74,
    line: "A lighter day. Asr slipped, and the walk still happened.",
    kcal: 2480,
    protein: 112,
    mood: "Quiet" as (typeof MOODS)[number],
    prayers: [true, true, false, true, true],
  },
  {
    id: "Sun",
    score: 88,
    line: "Training done, mood bright, every salah on time.",
    kcal: 2210,
    protein: 141,
    mood: "Bright" as (typeof MOODS)[number],
    prayers: [true, true, true, true, true],
  },
] as const;

const KCAL_TARGET = 2500;

const RAIL = [
  { label: "Nutrition", detail: "2,320 kcal" },
  { label: "Salah", detail: "5 on time" },
  { label: "Mood", detail: "Settled" },
  { label: "Focus", detail: "A long stretch" },
  { label: "Quran", detail: "Ayahs read" },
  { label: "Notes", detail: "On this device" },
];

const FACTS = [
  { label: "Calories", value: "2,320" },
  { label: "Protein", value: "128g" },
  { label: "Salah", value: "5 on time" },
  { label: "Mood", value: "Settled" },
];

/** A local preview. Taps stay in this card and are never saved. */
export function HeroPreview() {
  const [dayId, setDayId] = useState<(typeof DAYS)[number]["id"]>("Fri");
  const day = DAYS.find((item) => item.id === dayId) ?? DAYS[0];
  const [prayers, setPrayers] = useState<boolean[]>([...day.prayers]);
  const [mood, setMood] = useState<(typeof MOODS)[number]>(day.mood);
  const [barIn, setBarIn] = useState(false);
  const kcal = 2320;

  useEffect(() => {
    const id = requestAnimationFrame(() => setBarIn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  function selectDay(next: (typeof DAYS)[number]) {
    setDayId(next.id);
    setPrayers([...next.prayers]);
    setMood(next.mood);
  }

  const ratio = Math.max(0.08, Math.min(1, day.kcal / KCAL_TARGET));
  const dash = 2 * Math.PI * 52;
  const prayed = prayers.filter(Boolean).length;
  const score = useMemo(() => {
    const prayerPart = (prayed / prayers.length) * 24;
    const foodPart = (1 - Math.min(1, Math.abs(KCAL_TARGET - kcal) / 800)) * 28;
    const moodPart = mood === "Bright" ? 22 : mood === "Settled" ? 18 : mood === "Quiet" ? 14 : 8;
    return Math.round(Math.max(40, Math.min(96, 18 + prayerPart + foodPart + moodPart)));
  }, [kcal, mood, prayed, prayers.length]);

  return (
    <div className="overflow-hidden rounded-[28px] border border-black/[0.06] bg-[#e7eee9]/95 shadow-[0_30px_80px_-40px_rgba(16,32,24,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-[#141c18]/92">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.05] px-4 py-3 dark:border-white/10 sm:px-5">
        <div className="flex items-center gap-2">
          <LogoMark size={22} />
          <span className="text-sm font-medium">This week</span>
        </div>
        <div className="flex rounded-full bg-[#eef3ef] p-1 dark:bg-black/30" role="tablist" aria-label="Preview day">
          {DAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === dayId}
              onClick={() => selectDay(item)}
              className={
                item.id === dayId
                  ? "rounded-full bg-white px-3 py-1 text-xs font-medium shadow-sm dark:bg-[#1c2822]"
                  : "rounded-full px-3 py-1 text-xs text-text-secondary"
              }
            >
              {item.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[176px_minmax(0,1fr)_168px]">
        <aside className="hidden border-r border-black/[0.06] p-4 dark:border-white/10 lg:block">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">Sections</p>
          <ul className="mt-2 space-y-1">
            {RAIL.map((item, index) => (
              <li key={item.label} className={index === 0 ? "rounded-xl bg-white px-3 py-2 dark:bg-[#1c2822]" : "rounded-xl px-3 py-2"}>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-text-secondary">{item.detail}</p>
              </li>
            ))}
          </ul>
        </aside>
        <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-1">
        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
          <div className="relative h-36 w-36 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-black/5 dark:text-white/10" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#18B566"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${ratio * dash} ${dash}`}
                className="transition-[stroke-dasharray] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-mono text-3xl font-semibold tabular-nums tracking-tight">{score}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-text-secondary">Today</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0d6b40] dark:text-[#8ee0b0]">
              Nutrition
            </p>
            <p className="mt-1 font-mono text-sm tabular-nums">
              {kcal.toLocaleString()} / {KCAL_TARGET.toLocaleString()} kcal
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10" aria-hidden>
              <div
                className="h-full rounded-full bg-[#18B566] transition-[width] duration-700 ease-out"
                style={{ width: barIn ? `${(kcal / KCAL_TARGET) * 100}%` : "0%" }}
              />
            </div>
            <p className="text-xs text-text-secondary">{day.protein}g protein</p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold tracking-[-0.04em]">Still a clear day</p>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">{day.line}</p>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            Salah
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {PRAYERS.map((name, index) => {
              const on = prayers[index];
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setPrayers((current) => current.map((value, i) => (i === index ? !value : value)))
                  }
                  className={
                    on
                      ? "rounded-xl bg-[#18B566]/15 px-1 py-2 text-center"
                      : "rounded-xl bg-black/[0.04] px-1 py-2 text-center dark:bg-white/[0.04]"
                  }
                >
                  <span
                    className={
                      on
                        ? "mx-auto mb-1 block h-1.5 w-1.5 rounded-full bg-[#18B566]"
                        : "mx-auto mb-1 block h-1.5 w-1.5 rounded-full bg-black/15 dark:bg-white/20"
                    }
                  />
                  <span className="block truncate text-[10px] font-medium sm:text-xs">{name}</span>
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            Mood
          </p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mood === item}
                onClick={() => setMood(item)}
                className={
                  mood === item
                    ? "rounded-full bg-[#101814] px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-[#101814]"
                    : "rounded-full bg-black/[0.04] px-3 py-1.5 text-xs text-text-secondary dark:bg-white/[0.06]"
                }
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        </div>
        <aside className="hidden border-l border-black/[0.06] p-4 dark:border-white/10 lg:block">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">Today</p>
          <ul className="mt-2 space-y-2">
            {FACTS.map((fact) => (
              <li key={fact.label} className="rounded-xl bg-white px-3 py-2 dark:bg-[#1c2822]">
                <p className="text-[11px] text-text-secondary">{fact.label}</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{fact.value}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
