"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils/cn";

type ProductivityFields = Pick<
  DailyEntryInput,
  "deepWorkMinutes" | "studyMinutes" | "focusScore" | "goalsCompleted" | "goalsTotal"
>;

interface ProductivitySectionProps {
  value: ProductivityFields;
  onChange: (patch: Partial<ProductivityFields>) => void;
  detailed: boolean;
}

const PRESETS: { label: string; values: Partial<ProductivityFields> }[] = [
  { label: "Balanced", values: { focusScore: 7, deepWorkMinutes: 90, studyMinutes: 60, goalsCompleted: 2, goalsTotal: 3 } },
  { label: "Deep work", values: { focusScore: 8, deepWorkMinutes: 180, studyMinutes: 30, goalsCompleted: 2, goalsTotal: 3 } },
  { label: "Study day", values: { focusScore: 7, deepWorkMinutes: 60, studyMinutes: 120, goalsCompleted: 3, goalsTotal: 4 } },
  { label: "Reset", values: { deepWorkMinutes: null, studyMinutes: null, focusScore: null, goalsCompleted: null, goalsTotal: null } },
];

export function ProductivitySection({
  value,
  onChange,
  detailed,
}: ProductivitySectionProps) {
  const adjust = (key: keyof ProductivityFields, delta: number) => {
    const current = value[key] ?? 0;
    onChange({ [key]: Math.max(0, current + delta) } as Partial<ProductivityFields>);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            variant={preset.label === "Reset" ? "ghost" : "secondary"}
            size="sm"
            className={cn("h-8 text-xs", preset.label === "Deep work" && "text-accent-primary")}
            onClick={() => onChange(preset.values)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Focus score</Label>
          <span className="font-mono text-sm font-semibold tabular-nums text-accent-primary">
            {value.focusScore ?? "–"}/10
          </span>
        </div>
        <Slider
          min={1}
          max={10}
          step={1}
          value={[value.focusScore ?? 5]}
          onValueChange={([focusScore]) => onChange({ focusScore })}
          aria-label="Focus score"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="goals-completed" className="mb-2 block">
            Goals done
          </Label>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("goalsCompleted", -1)} disabled={(value.goalsCompleted ?? 0) <= 0} aria-label="Decrease goals done">
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              id="goals-completed"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="3"
              value={value.goalsCompleted ?? ""}
              onChange={(e) =>
                onChange({
                  goalsCompleted: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
            <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("goalsCompleted", 1)} aria-label="Increase goals done">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div>
          <Label htmlFor="goals-total" className="mb-2 block">
            Goals total
          </Label>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("goalsTotal", -1)} disabled={(value.goalsTotal ?? 0) <= 0} aria-label="Decrease goals total">
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              id="goals-total"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="4"
              value={value.goalsTotal ?? ""}
              onChange={(e) =>
                onChange({
                  goalsTotal: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
            <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("goalsTotal", 1)} aria-label="Increase goals total">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {detailed && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="deep-work" className="mb-2 block">
              Deep work
              <span className="ml-1 text-xs text-text-secondary/70">min</span>
            </Label>
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("deepWorkMinutes", -15)} disabled={(value.deepWorkMinutes ?? 0) <= 0} aria-label="Decrease deep work minutes">
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id="deep-work"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="180"
                value={value.deepWorkMinutes ?? ""}
                onChange={(e) =>
                  onChange({
                    deepWorkMinutes: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
              <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("deepWorkMinutes", 15)} aria-label="Increase deep work minutes">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div>
            <Label htmlFor="study" className="mb-2 block">
              Study
              <span className="ml-1 text-xs text-text-secondary/70">min</span>
            </Label>
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("studyMinutes", -15)} disabled={(value.studyMinutes ?? 0) <= 0} aria-label="Decrease study minutes">
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id="study"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="60"
                value={value.studyMinutes ?? ""}
                onChange={(e) =>
                  onChange({
                    studyMinutes: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
              <Button type="button" variant="secondary" size="icon" className="h-9 w-9" onClick={() => adjust("studyMinutes", 15)} aria-label="Increase study minutes">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
