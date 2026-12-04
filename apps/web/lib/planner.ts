"use client";

/**
 * Day-plan templates — reusable, not tied to any date. Stored in localStorage
 * (not the database) so plans never bloat your account storage; only goals and
 * logged days live server-side. A handful of templates is a few KB on-device.
 */
import { useEffect, useState } from "react";

export interface PlanBlock {
  id: string;
  time: string; // freeform, e.g. "05:20 – 05:50 am"
  activity: string;
}

export interface PlanTemplate {
  id: string;
  name: string;
  emoji: string;
  blocks: PlanBlock[];
}

const STORAGE_KEY = "lifeos.plan-templates";

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

/** A starter template (the user's own study-day plan) so the page isn't empty. */
export function defaultTemplates(): PlanTemplate[] {
  const blocks: [string, string][] = [
    ["05:15 am", "Bismillah — wake"],
    ["05:20 – 05:50 am", "Freshen up + water + Fajr"],
    ["06:00 – 07:20 am", "Deep study"],
    ["07:25 – 07:35 am", "Break"],
    ["07:40 – 09:00 am", "Deep study"],
    ["09:10 – 10:00 am", "Breakfast"],
    ["10:10 – 11:10 am", "Study"],
    ["11:15 – 11:25 am", "Break + water"],
    ["11:30 – 12:30 pm", "Study"],
    ["12:40 – 02:00 pm", "Dhuhr + break"],
    ["02:15 – 03:00 pm", "Milkshake"],
    ["03:00 – 04:45 pm", "Study"],
    ["04:50 – 07:00 pm", "Asr + water + Maghrib + break"],
    ["07:00 – 08:00 pm", "Planning for tomorrow"],
    ["08:00 – 09:30 pm", "Isha + dinner"],
    ["09:30 – 10:00 pm", "Quick day review"],
    ["10:00 pm", "Sleep (≈ 7 hrs · study ≈ 7–8 hrs)"],
  ];
  return [
    {
      id: uid(),
      name: "Off-Day Study Plan",
      emoji: "📖",
      blocks: blocks.map(([time, activity]) => ({ id: uid(), time, activity })),
    },
  ];
}

export function loadTemplates(): PlanTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PlanTemplate[];
  } catch {
    /* ignore */
  }
  return defaultTemplates();
}

export function saveTemplates(templates: PlanTemplate[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    /* storage full / unavailable — non-fatal */
  }
}

export function emptyTemplate(): PlanTemplate {
  return {
    id: uid(),
    name: "New plan",
    emoji: "🗓️",
    blocks: [{ id: uid(), time: "", activity: "" }],
  };
}

export function newBlock(): PlanBlock {
  return { id: uid(), time: "", activity: "" };
}

/** React hook: templates state synced to localStorage. */
export function usePlanTemplates() {
  const [templates, setTemplates] = useState<PlanTemplate[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTemplates(loadTemplates());
    setLoaded(true);
  }, []);

  function update(next: PlanTemplate[]) {
    setTemplates(next);
    saveTemplates(next);
  }

  return { templates, loaded, update };
}
