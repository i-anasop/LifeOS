"use client";

import type { DiarySection } from "@lifeos/shared-types";
import { DIARY_SECTION_META } from "@/lib/diary";
import { cn } from "@/lib/utils/cn";

export function SectionPicker({
  value,
  onChange,
}: {
  value: DiarySection[];
  onChange: (next: DiarySection[]) => void;
}) {
  function toggle(id: DiarySection) {
    onChange(
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {DIARY_SECTION_META.map((section) => {
        const selected = value.includes(section.id);
        return (
          <button
            key={section.id}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(section.id)}
            className={cn(
              "rounded-2xl border px-3 py-3 text-left transition-colors",
              selected
                ? "border-[#18B566] bg-[#18B566]/10"
                : "border-border bg-surface hover:border-[#18B566]/40",
            )}
          >
            <span className="block text-sm font-medium">{section.label}</span>
            <span className="mt-0.5 block text-xs text-text-secondary">
              {section.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
