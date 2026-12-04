"use client";

/** Theme selector — light (default) / dark / system. */
import { Monitor, Moon, Sun } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useThemeStore, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils/cn";

const OPTIONS: { value: Theme; label: string; icon: typeof Moon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function AppearanceCard() {
  const { theme, setTheme } = useThemeStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Light is the Sahar default. Dark stays available.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="radiogroup"
          aria-label="Theme"
          className="flex gap-1 rounded-md bg-surface-elevated/60 p-1"
        >
          {OPTIONS.map((option) => {
            const selected = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTheme(option.value)}
                className={cn(
                  "flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-sm text-sm font-medium transition-all",
                  selected
                    ? "bg-surface text-text-primary shadow"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                <option.icon className="h-4 w-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
