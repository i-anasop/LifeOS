"use client";

import type { GymCategory, GymLog, GymStatus } from "@lifeos/shared-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";
import { SegmentedControl } from "./SegmentedControl";

const STATUS_OPTIONS = [
  {
    value: "completed" as GymStatus,
    label: "Completed",
    activeClassName: "bg-accent-success/20 text-accent-success shadow",
  },
  {
    value: "rest_day" as GymStatus,
    label: "Rest day",
    activeClassName: "bg-accent-primary/20 text-accent-primary shadow",
  },
  {
    value: "missed" as GymStatus,
    label: "Missed",
    activeClassName: "bg-accent-danger/20 text-accent-danger shadow",
  },
];

const CATEGORIES: { value: GymCategory; label: string }[] = [
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "legs", label: "Legs" },
  { value: "shoulders", label: "Shoulders" },
  { value: "arms", label: "Arms" },
  { value: "full_body", label: "Full body" },
  { value: "custom", label: "Custom" },
];

interface GymSectionProps {
  gym: GymLog | null;
  onChange: (gym: GymLog | null) => void;
}

export function GymSection({ gym, onChange }: GymSectionProps) {
  return (
    <div className="space-y-4">
      <SegmentedControl
        ariaLabel="Gym status"
        options={STATUS_OPTIONS}
        value={gym?.status ?? null}
        onChange={(status) => onChange(status ? { ...gym, status } : null)}
      />

      {gym?.status === "completed" && (
        <>
          <div>
            <Label className="mb-2 block">Muscle group</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const selected = gym.category === category.value;
                return (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...gym,
                        category: selected ? null : category.value,
                      })
                    }
                    className={cn(
                      "min-h-[40px] rounded-full border px-4 text-xs font-medium transition-all",
                      selected
                        ? "border-accent-primary/60 bg-accent-primary/15 text-accent-primary"
                        : "border-border bg-surface-elevated/50 text-text-secondary hover:text-text-primary",
                    )}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {gym.category === "custom" && (
            <div>
              <Label htmlFor="gym-custom" className="mb-2 block">
                Workout name
              </Label>
              <Input
                id="gym-custom"
                placeholder="e.g. Boxing"
                value={gym.customLabel ?? ""}
                onChange={(e) =>
                  onChange({ ...gym, customLabel: e.target.value || null })
                }
              />
            </div>
          )}

          <div>
            <Label htmlFor="gym-duration" className="mb-2 block">
              Duration (minutes)
            </Label>
            <Input
              id="gym-duration"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="60"
              value={gym.durationMinutes ?? ""}
              onChange={(e) =>
                onChange({
                  ...gym,
                  durationMinutes: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </div>
        </>
      )}
    </div>
  );
}
