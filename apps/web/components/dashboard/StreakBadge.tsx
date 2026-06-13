"use client";

/** StreakBadge — pill with streak count + flame icon (docs/UI_DESIGN_SYSTEM.md). */
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StreakBadgeProps {
  count: number;
  label: string;
  className?: string;
}

export function StreakBadge({ count, label, className }: StreakBadgeProps) {
  const active = count > 0;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm",
        active
          ? "border-accent-warning/30 bg-accent-warning/10 text-accent-warning"
          : "border-border bg-surface-elevated/50 text-text-secondary",
        className,
      )}
    >
      <Flame
        className={cn("h-4 w-4", active ? "fill-accent-warning/40" : "opacity-50")}
      />
      <span className="font-mono font-semibold tabular-nums">{count}</span>
      <span className="text-xs text-text-secondary">{label}</span>
    </motion.div>
  );
}
