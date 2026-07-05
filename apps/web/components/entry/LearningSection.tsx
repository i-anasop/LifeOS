"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";

type LearningFields = Pick<
  DailyEntryInput,
  "quranAyahs" | "arabicMinutes" | "tajweedMinutes" | "aiMinutes"
>;

interface LearningSectionProps {
  value: LearningFields;
  onChange: (patch: Partial<LearningFields>) => void;
}

interface FieldDef {
  key: keyof LearningFields;
  label: string;
  placeholder: string;
  unit: string;
  step: number;
}

const FIELDS: FieldDef[] = [
  { key: "quranAyahs", label: "Quran", placeholder: "12", unit: "ayahs", step: 1 },
  { key: "arabicMinutes", label: "Arabic", placeholder: "30", unit: "min", step: 5 },
  { key: "tajweedMinutes", label: "Tajweed", placeholder: "20", unit: "min", step: 5 },
  { key: "aiMinutes", label: "AI", placeholder: "15", unit: "min", step: 5 },
];

const PRESETS: { label: string; values: Partial<LearningFields> }[] = [
  {
    label: "Light",
    values: { quranAyahs: 5, arabicMinutes: 15, tajweedMinutes: 10, aiMinutes: 10 },
  },
  {
    label: "Balanced",
    values: { quranAyahs: 10, arabicMinutes: 20, tajweedMinutes: 15, aiMinutes: 15 },
  },
  {
    label: "Deep",
    values: { quranAyahs: 20, arabicMinutes: 30, tajweedMinutes: 20, aiMinutes: 30 },
  },
  { label: "Reset", values: { quranAyahs: null, arabicMinutes: null, tajweedMinutes: null, aiMinutes: null } },
];

export function LearningSection({ value, onChange }: LearningSectionProps) {
  const setField = (key: keyof LearningFields, next: number | null) =>
    onChange({ [key]: next } as Partial<LearningFields>);

  const adjustField = (key: keyof LearningFields, delta: number) => {
    const current = value[key] ?? 0;
    setField(key, Math.max(0, current + delta));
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
            className={cn(
              "h-8 text-xs",
              preset.label === "Deep" && "text-accent-primary",
            )}
            onClick={() => onChange(preset.values)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => {
          const current = value[field.key] ?? null;
          return (
            <div key={field.key} className="rounded-md border border-border bg-surface-elevated/30 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Label htmlFor={`learning-${field.key}`} className="block">
                  {field.label}
                  <span className="ml-1 text-xs text-text-secondary/70">{field.unit}</span>
                </Label>
                <span className="font-mono text-sm font-semibold tabular-nums text-text-primary">
                  {current ?? "–"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => adjustField(field.key, -field.step)}
                  disabled={current === null || current <= 0}
                  aria-label={`Decrease ${field.label}`}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id={`learning-${field.key}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder={field.placeholder}
                  value={current ?? ""}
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
                  onClick={() => adjustField(field.key, field.step)}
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