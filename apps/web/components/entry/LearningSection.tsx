"use client";

import type { DailyEntryInput } from "@lifeos/shared-types";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { legacyKeyForTopic, minutesForTopic } from "@/lib/learning";

type LearningFields = Pick<
  DailyEntryInput,
  "learningLog" | "arabicMinutes" | "tajweedMinutes" | "aiMinutes"
>;

export function LearningSection({
  topics,
  value,
  onChange,
}: {
  topics: string[];
  value: LearningFields;
  onChange: (patch: Partial<LearningFields>) => void;
}) {
  if (topics.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-text-secondary">
        No topics yet. Add the ones you want to track in Settings.
      </p>
    );
  }

  function setMinutes(topic: string, next: number | null) {
    const learningLog = { ...(value.learningLog ?? {}) };
    if (next == null) delete learningLog[topic];
    else learningLog[topic] = next;
    const legacy = legacyKeyForTopic(topic);
    onChange({
      learningLog,
      ...(legacy ? { [legacy]: next } : {}),
    });
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {topics.map((topic) => {
        const current = minutesForTopic(topic, value);
        return (
          <div key={topic} className="rounded-md border border-border bg-surface-elevated/30 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Label htmlFor={`learning-${topic}`} className="block">
                {topic}
                <span className="ml-1 text-xs text-text-secondary/70">min</span>
              </Label>
              <span className="font-mono text-sm font-semibold tabular-nums">{current ?? "–"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => setMinutes(topic, Math.max(0, (current ?? 0) - 5))}
                disabled={current == null || current <= 0}
                aria-label={`Decrease ${topic}`}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id={`learning-${topic}`}
                type="number"
                inputMode="numeric"
                min={0}
                value={current ?? ""}
                onChange={(event) =>
                  setMinutes(topic, event.target.value ? Number(event.target.value) : null)
                }
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => setMinutes(topic, (current ?? 0) + 5)}
                aria-label={`Increase ${topic}`}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
