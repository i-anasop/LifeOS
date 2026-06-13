"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type ProductivityFields = Pick<
  DailyEntryInput,
  "deepWorkMinutes" | "studyMinutes" | "focusScore" | "goalsCompleted" | "goalsTotal"
>;

interface ProductivitySectionProps {
  value: ProductivityFields;
  onChange: (patch: Partial<ProductivityFields>) => void;
  detailed: boolean;
}

export function ProductivitySection({
  value,
  onChange,
  detailed,
}: ProductivitySectionProps) {
  return (
    <div className="space-y-4">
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
        </div>
        <div>
          <Label htmlFor="goals-total" className="mb-2 block">
            Goals total
          </Label>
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
        </div>
      </div>

      {detailed && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="deep-work" className="mb-2 block">
              Deep work
              <span className="ml-1 text-xs text-text-secondary/70">min</span>
            </Label>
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
          </div>
          <div>
            <Label htmlFor="study" className="mb-2 block">
              Study
              <span className="ml-1 text-xs text-text-secondary/70">min</span>
            </Label>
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
          </div>
        </div>
      )}
    </div>
  );
}
