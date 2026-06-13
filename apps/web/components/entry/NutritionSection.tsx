"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type NutritionFields = Pick<
  DailyEntryInput,
  "calories" | "proteinG" | "carbsG" | "fatsG" | "waterMl" | "weightKg"
>;

interface NutritionSectionProps {
  value: NutritionFields;
  onChange: (patch: Partial<NutritionFields>) => void;
  detailed: boolean;
}

interface FieldDef {
  key: keyof NutritionFields;
  label: string;
  placeholder: string;
  unit: string;
  detailedOnly?: boolean;
  step?: string;
}

const FIELDS: FieldDef[] = [
  { key: "calories", label: "Calories", placeholder: "2400", unit: "kcal" },
  { key: "proteinG", label: "Protein", placeholder: "130", unit: "g" },
  { key: "carbsG", label: "Carbs", placeholder: "250", unit: "g", detailedOnly: true },
  { key: "fatsG", label: "Fats", placeholder: "80", unit: "g", detailedOnly: true },
  { key: "waterMl", label: "Water", placeholder: "2500", unit: "ml", detailedOnly: true },
  { key: "weightKg", label: "Weight", placeholder: "76.5", unit: "kg", detailedOnly: true, step: "0.1" },
];

export function NutritionSection({ value, onChange, detailed }: NutritionSectionProps) {
  const fields = FIELDS.filter((f) => detailed || !f.detailedOnly);

  return (
    <div className="grid grid-cols-2 gap-3">
      {fields.map((field) => (
        <div key={field.key}>
          <Label htmlFor={`nutrition-${field.key}`} className="mb-2 block">
            {field.label}
            <span className="ml-1 text-xs text-text-secondary/70">{field.unit}</span>
          </Label>
          <Input
            id={`nutrition-${field.key}`}
            type="number"
            inputMode="decimal"
            min={0}
            step={field.step}
            placeholder={field.placeholder}
            value={value[field.key] ?? ""}
            onChange={(e) =>
              onChange({
                [field.key]: e.target.value ? Number(e.target.value) : null,
              })
            }
          />
        </div>
      ))}
    </div>
  );
}
