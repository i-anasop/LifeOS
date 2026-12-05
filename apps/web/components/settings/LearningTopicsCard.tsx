"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LEARNING_SUGGESTIONS, cleanTopic } from "@/lib/learning";

export function LearningTopicsCard({
  initialTopics,
  initialGoal,
}: {
  initialTopics: string[] | null;
  initialGoal: string | null;
}) {
  const [topics, setTopics] = useState<string[]>(initialTopics ?? []);
  const [goal, setGoal] = useState(initialGoal ?? "");
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  function add(raw: string) {
    const topic = cleanTopic(raw);
    if (!topic) return;
    setTopics((current) =>
      current.some((item) => item.toLowerCase() === topic.toLowerCase())
        ? current
        : [...current, topic].slice(0, 12),
    );
    setDraft("");
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/settings/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learningTopics: topics,
          mainGoal: goal.trim() || null,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success("Learning topics saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Learning</CardTitle>
        <CardDescription>Topics you want on the daily entry. Leave this empty to hide them.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input
          value={goal}
          maxLength={160}
          placeholder="Main goal"
          onChange={(event) => setGoal(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              className="rounded-full bg-[#18B566]/15 px-3 py-1 text-xs font-medium"
              onClick={() => setTopics((current) => current.filter((item) => item !== topic))}
            >
              {topic} ×
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            add(draft);
          }}
        >
          <Input
            value={draft}
            maxLength={32}
            placeholder="Add a topic"
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="secondary" size="sm">
            Add
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {LEARNING_SUGGESTIONS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="rounded-full border border-border px-2.5 py-1 text-xs text-text-secondary"
              onClick={() => add(topic)}
            >
              {topic}
            </button>
          ))}
        </div>
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save learning"}
        </Button>
      </CardContent>
    </Card>
  );
}
