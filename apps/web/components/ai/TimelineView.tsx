"use client";

/** Memory Timeline — vertical timeline of significant moments/milestones
 *  (docs/UI_DESIGN_SYSTEM.md pages table, US-12). */
import { motion } from "framer-motion";
import { CalendarRange, Milestone, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { TimelineMoment } from "@/lib/services/timeline";
import { cn } from "@/lib/utils/cn";
import { formatDisplayDate } from "@/lib/utils/dates";

const KIND_META = {
  milestone: { icon: Trophy, className: "bg-accent-warning/15 text-accent-warning" },
  weekly: { icon: CalendarRange, className: "bg-accent-primary/15 text-accent-primary" },
  monthly: { icon: Sparkles, className: "bg-mood-gradient text-white" },
} as const;

export function TimelineView({ moments }: { moments: TimelineMoment[] }) {
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Memory Timeline
      </h1>

      {moments.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-primary/10">
            <Milestone className="h-5 w-5 text-accent-primary" />
          </span>
          <div>
            <p className="font-medium">Nothing here yet</p>
            <p className="mt-1 max-w-xs text-sm text-text-secondary">
              Milestones, streak records, and AI reviews will collect here as
              your history grows.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/entry">Log today</Link>
          </Button>
        </div>
      ) : (
        <ol className="relative ml-4 space-y-6 border-l border-border pl-6">
          {moments.map((moment, i) => {
            const meta = KIND_META[moment.kind];
            return (
              <motion.li
                key={`${moment.kind}-${moment.date}-${i}`}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}
                className="relative"
              >
                <span
                  className={cn(
                    "absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-background",
                    meta.className,
                  )}
                >
                  <meta.icon className="h-3 w-3" />
                </span>
                <time className="text-xs text-text-secondary">
                  {formatDisplayDate(moment.date)}
                </time>
                <h3 className="mt-0.5 break-words font-display text-base font-semibold">
                  {moment.title}
                </h3>
                {moment.body && (
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-text-secondary">
                    {moment.body}
                  </p>
                )}
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
