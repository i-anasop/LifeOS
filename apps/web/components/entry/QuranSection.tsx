"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

const PRESETS = [10, 30, 50] as const;

type QuranFields = Pick<
  DailyEntryInput,
  "quranAyahs" | "quranSurah" | "quranJuz" | "quranPage"
>;

export function QuranSection({
  value,
  onChange,
}: {
  value: QuranFields;
  onChange: (patch: Partial<QuranFields>) => void;
}) {
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState("");
  const current = value.quranAyahs ?? null;
  const customActive = current != null && !PRESETS.includes(current as (typeof PRESETS)[number]);
  const saved = [value.quranSurah, value.quranJuz ? `juz ${value.quranJuz}` : null, value.quranPage ? `page ${value.quranPage}` : null]
    .filter(Boolean)
    .join(" · ");

  function commit(next: number | null) {
    onChange({ quranAyahs: next });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((count) => (
          <Button
            key={count}
            type="button"
            variant="secondary"
            size="sm"
            className={cn("h-8 text-xs", current === count && "border-[#18B566] text-[#0d6b40] dark:text-[#8ee0b0]")}
            onClick={() => {
              setCustom(false);
              commit(count);
            }}
          >
            {count}
          </Button>
        ))}
        <Button
          type="button"
          variant={custom || customActive ? "secondary" : "ghost"}
          size="sm"
          className="h-8 text-xs"
          aria-label="Custom ayah count"
          onClick={() => {
            setDraft(current != null ? String(current) : "");
            setCustom(true);
          }}
        >
          <Pencil className="h-3.5 w-3.5" />
          {customActive ? current : "Custom"}
        </Button>
      </div>
      {custom ? (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const next = Number(draft);
            if (!Number.isFinite(next) || next <= 0) {
              commit(null);
            } else {
              commit(Math.min(1000, Math.round(next)));
            }
            setCustom(false);
          }}
        >
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            autoFocus
            aria-label="Ayahs read"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" size="sm">
            Set
          </Button>
        </form>
      ) : null}
      <p className="text-sm text-text-secondary">
        {current != null ? `${current} ayahs read` : "Ayahs read"}
      </p>
      {saved ? <p className="text-xs text-text-secondary">On record: {saved}</p> : null}
    </div>
  );
}
