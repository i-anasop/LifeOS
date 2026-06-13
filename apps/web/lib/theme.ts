"use client";

/** Theme management — dark (default), light, or system (docs/ROADMAP.md
 *  Phase 3). Tokens for both live in globals.css; the class on <html>
 *  selects the set. A no-FOUC inline script in layout.tsx mirrors this. */
import { create } from "zustand";

export type Theme = "dark" | "light" | "system";

export const THEME_STORAGE_KEY = "lifeos.theme";

export function resolveTheme(theme: Theme): "dark" | "light" {
  if (theme !== "system") return theme;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function applyToDocument(theme: Theme) {
  const resolved = resolveTheme(theme);
  const root = document.documentElement;
  root.classList.remove("dark", "light");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
}

interface ThemeStore {
  theme: Theme;
  resolved: "dark" | "light";
  setTheme: (theme: Theme) => void;
  /** Re-sync from localStorage on mount (set pre-hydration by the inline script). */
  hydrate: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: "dark",
  resolved: "dark",

  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
    applyToDocument(theme);
    set({ theme, resolved: resolveTheme(theme) });
  },

  hydrate: () => {
    let stored: Theme = "dark";
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw === "light" || raw === "system" || raw === "dark") stored = raw;
    } catch {}
    applyToDocument(stored);
    set({ theme: stored, resolved: resolveTheme(stored) });
  },
}));
