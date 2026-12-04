"use client";

import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "@/lib/theme";
import { cn } from "@/lib/utils/cn";

/** Switches between light and dark and stores the choice in the existing theme key. */
export function ThemeToggle({ className }: { className?: string }) {
  const resolved = useThemeStore((s) => s.resolved);
  const setTheme = useThemeStore((s) => s.setTheme);
  const toDark = resolved !== "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(toDark ? "dark" : "light")}
      aria-label={toDark ? "Switch to dark theme" : "Switch to light theme"}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface/90 text-text-primary shadow-sm backdrop-blur",
        className,
      )}
    >
      {toDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
