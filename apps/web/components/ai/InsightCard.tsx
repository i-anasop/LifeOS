"use client";

/** InsightCard — glassmorphic card with AI icon (docs/UI_DESIGN_SYSTEM.md). */
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface InsightCardProps {
  content: string | null;
  date?: string | null;
  loading?: boolean;
  title?: string;
  className?: string;
}

export function InsightCard({
  content,
  date,
  loading,
  title = "AI Insight",
  className,
}: InsightCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.21, 1.02, 0.73, 1] }}
      className={cn("glass-ai rounded-lg p-5", className)}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-mood-gradient shadow-glow">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-widest text-accent-primary">
              {title}
            </span>
            {date && (
              <span className="text-xs text-text-secondary">{date}</span>
            )}
          </div>
          {loading ? (
            <div className="space-y-2 pt-1">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ) : content ? (
            <p className="text-sm leading-relaxed text-text-primary/90">{content}</p>
          ) : (
            <p className="text-sm text-text-secondary">
              Log your day to get a personalized insight.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
