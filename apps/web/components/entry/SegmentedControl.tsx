"use client";

/** Segmented control used for prayer/gym statuses — 44px touch targets. */
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  activeClassName?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T | null | undefined;
  onChange: (value: T | null) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full gap-1 rounded-md bg-surface-elevated/60 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <motion.button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            whileTap={{ scale: 0.96 }}
            onClick={() => onChange(selected ? null : option.value)}
            className={cn(
              "min-h-[40px] flex-1 rounded-sm px-2 text-xs font-medium transition-all duration-150",
              selected
                ? option.activeClassName ??
                    "bg-accent-primary/20 text-accent-primary shadow"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            {option.label}
          </motion.button>
        );
      })}
    </div>
  );
}
