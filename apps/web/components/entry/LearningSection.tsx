"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
}

const FIELDS: FieldDef[] = [
  { key: "quranAyahs", label: "Quran", placeholder: "12", unit: "ayahs" },
  { key: "arabicMinutes", label: "Arabic", placeholder: "30", unit: "min" },
  { key: "tajweedMinutes", label: "Tajweed", placeholder: "20", unit: "min" },
  { key: "aiMinutes", label: "AI", placeholder: "15", unit: "min" },
];

export function LearningSection({ value, onChange }: LearningSectionProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {FIELDS.map((field) => (
        <div key={field.key}>
          <Label htmlFor={`learning-${field.key}`} className="mb-2 block">
            {field.label}
            <span className="ml-1 text-xs text-text-secondary/70">{field.unit}</span>
          </Label>
          <Input
            id={`learning-${field.key}`}
            type="number"
            inputMode="numeric"
            min={0}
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