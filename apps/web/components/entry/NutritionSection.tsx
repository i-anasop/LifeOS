"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";

type NutritionFields = Pick<
  DailyEntryInput,
  "calories" | "proteinG" | "carbsG" | "fatsG" | "waterMl" | "weightKg"
>;

interface NutritionSectionProps {
  value: NutritionFields;
  onChange: (patch: Partial<NutritionFields>) => void;
  detailed: boolean;
  targets?: Partial<NutritionFields>;
}

interface FieldDef {
  key: keyof NutritionFields;
  label: string;
  placeholder: string;
  unit: string;
  detailedOnly?: boolean;
  step: number;
}

const FIELDS: FieldDef[] = [
  { key: "calories", label: "Calories", placeholder: "2400", unit: "kcal", step: 50 },
  { key: "proteinG", label: "Protein", placeholder: "130", unit: "g", step: 10 },
  { key: "carbsG", label: "Carbs", placeholder: "250", unit: "g", detailedOnly: true, step: 25 },
  { key: "fatsG", label: "Fats", placeholder: "80", unit: "g", detailedOnly: true, step: 10 },
  { key: "waterMl", label: "Water", placeholder: "2500", unit: "ml", detailedOnly: true, step: 250 },
  { key: "weightKg", label: "Weight", placeholder: "76.5", unit: "kg", detailedOnly: true, step: 0.1 },
];

const PRESETS: { label: string; values: Partial<NutritionFields> }[] = [
  { label: "Balanced", values: { calories: 2400, proteinG: 130, waterMl: 2500 } },
  { label: "High protein", values: { calories: 2300, proteinG: 160, waterMl: 2500 } },
  { label: "Hydrate", values: { waterMl: 3500 } },
  { label: "Reset", values: { calories: null, proteinG: null, carbsG: null, fatsG: null, waterMl: null, weightKg: null } },
];

export function NutritionSection({ value, onChange, detailed, targets }: NutritionSectionProps) {
  const fields = FIELDS.filter(
    (f) => detailed || !f.detailedOnly || (targets?.[f.key] != null),
  );

  const setField = (key: keyof NutritionFields, next: number | null) =>
    onChange({ [key]: next } as Partial<NutritionFields>);

  const adjustField = (field: FieldDef, delta: number) => {
    const current = value[field.key];
    const next = (current ?? 0) + delta;
    setField(field.key, Math.max(0, Number(next.toFixed(field.step < 1 ? 1 : 0))));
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
            className={cn("h-8 text-xs", preset.label === "Balanced" && "text-accent-success")}
            onClick={() => onChange(preset.values)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fields.map((field) => {
          const current = value[field.key] ?? null;
          return (
            <div key={field.key} className="rounded-md border border-border bg-surface-elevated/30 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Label htmlFor={`nutrition-${field.key}`} className="block">
                  {field.label}
                  <span className="ml-1 text-xs text-text-secondary/70">{field.unit}</span>
                </Label>
                <span className="text-right font-mono text-sm font-semibold tabular-nums text-text-primary">
                  {current ?? "–"}
                  {targets?.[field.key] != null && (
                    <span className="block text-[10px] font-sans font-medium text-text-secondary">
                      of {targets[field.key]}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => adjustField(field, -field.step)}
                  disabled={current === null || current <= 0}
                  aria-label={`Decrease ${field.label}`}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id={`nutrition-${field.key}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={field.step}
                  placeholder={field.placeholder}
                  value={current ?? ""}
                  className="h-9 w-auto min-w-0 flex-1 px-1 text-center text-sm tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  onChange={(e) =>
                    setField(
                      field.key,
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => adjustField(field, field.step)}
                  aria-label={`Increase ${field.label}`}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
