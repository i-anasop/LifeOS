"use client";

/** "About you" — a note the AI reads so it knows the user (goals, context,
 *  who they are). Encrypted at rest, fed into every AI agent. */
import { Loader2, Save, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function AboutYouCard() {
  const [about, setAbout] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/about")
      .then((r) => r.json())
      .then((d) => setAbout(d.about ?? ""))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ about }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success("Saved — your AI knows you a little better now");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent-primary" />
          About you
        </CardTitle>
        <CardDescription>
          Tell LifeOS who you are — your goals, routine, what you&apos;re working
          on, what matters to you. Every AI insight, review, and chat answer
          will use this. Stored encrypted; only you and the AI ever see it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          disabled={!loaded}
          maxLength={4000}
          rows={6}
          placeholder={
            "e.g. I'm a CS student aiming for 7-8h of deep study a day and to never miss Fajr. I want to gain muscle (goal 120g protein), pray every salah with jamaat, and build consistency in tahajjud…"
          }
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-secondary">
            {about.length}/4000
          </span>
          <Button onClick={save} disabled={!loaded || saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
