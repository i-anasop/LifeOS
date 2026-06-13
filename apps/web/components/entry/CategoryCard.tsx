"use client";

/**
 * CategoryCard — collapsible card per tracking category in the entry form
 * (docs/UI_DESIGN_SYSTEM.md). Wraps an AccordionItem with an icon, title,
 * and a completion summary shown when collapsed.
 */
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils/cn";

interface CategoryCardProps {
  value: string;
  title: string;
  icon: LucideIcon;
  iconClassName?: string;
  /** Short summary shown next to the title once data is filled in. */
  summary?: string | null;
  filled?: boolean;
  children: React.ReactNode;
}

export function CategoryCard({
  value,
  title,
  icon: Icon,
  iconClassName,
  summary,
  filled,
  children,
}: CategoryCardProps) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-elevated",
              iconClassName,
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-medium">{title}</span>
              {filled && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-success/20">
                  <Check className="h-3 w-3 text-accent-success" />
                </span>
              )}
            </div>
            {summary && (
              <p className="truncate text-xs text-text-secondary">{summary}</p>
            )}
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent>{children}</AccordionContent>
    </AccordionItem>
  );
}
