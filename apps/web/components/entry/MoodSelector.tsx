"use client";

/** MoodSelector — 5-emoji horizontal selector with press animation
 *  (docs/UI_DESIGN_SYSTEM.md). 44px+ tap targets. */
import type { Mood } from "@lifeos/shared-types";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: "excellent", emoji: "😄", label: "Excellent" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "neutral", emoji: "😐", label: "Neutral" },
  { value: "bad", emoji: "😞", label: "Bad" },
  { value: "very_bad", emoji: "😣", label: "Very bad" },
];

interface MoodSelectorProps {
  value: Mood | null | undefined;
  onChange: (mood: Mood | null) => void;
  className?: string;
}

export function MoodSelector({ value, onChange, className }: MoodSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Mood"
      className={cn("flex justify-between gap-1", className)}
    >
      {MOODS.map((mood) => {
        const selected = value === mood.value;
        return (
          <motion.button
            key={mood.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={mood.label}
            whileTap={{ scale: 0.82 }}
            onClick={() => onChange(selected ? null : mood.value)}
            className={cn(
              "flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-md border py-2 transition-all duration-200",
              selected
                ? "border-accent-primary/60 bg-accent-primary/10 shadow-glow"
                : "border-transparent bg-surface-elevated/50 hover:bg-surface-elevated",
            )}
          >
            <span
              className={cn(
                "text-2xl transition-transform duration-200",
                selected ? "scale-110" : "grayscale-[35%] opacity-80",
              )}
            >
              {mood.emoji}
            </span>
            <span
              className={cn(
                "text-[10px] font-medium",
                selected ? "text-accent-primary" : "text-text-secondary",
              )}
            >
              {mood.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
