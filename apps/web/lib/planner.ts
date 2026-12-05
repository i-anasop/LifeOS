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

/** New devices start empty. A saved plan in localStorage is left as-is. */
export function defaultTemplates(): PlanTemplate[] {
  return [];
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
