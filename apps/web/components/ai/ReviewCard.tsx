"use client";

/** Weekly/Monthly review card with on-demand generation. */
import { motion } from "framer-motion";
import { CalendarRange, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ReviewCardProps {
  kind: "weekly" | "monthly";
  review: string | null;
  period?: string | null;
  aiEnabled: boolean;
}

export function ReviewCard({ kind, review, period, aiEnabled }: ReviewCardProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    try {
      const response = await fetch(`/api/ai/${kind}-review`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Generation failed");
      toast.success(
        body.cached
          ? "Review already generated for this period"
          : `${kind === "weekly" ? "Weekly" : "Monthly"} review ready`,
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Generation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-accent-primary" />
            {kind === "weekly" ? "Weekly review" : "Monthly review"}
          </CardTitle>
          {period && <CardDescription>{period}</CardDescription>}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={generate}
          disabled={busy || !aiEnabled}
          title={aiEnabled ? undefined : "Set GEMINI_API_KEY to enable"}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {review ? "Refresh" : "Generate"}
        </Button>
      </CardHeader>
      <CardContent>
        {review ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="whitespace-pre-line text-sm leading-relaxed text-text-primary/90"
          >
            {review}
          </motion.p>
        ) : (
          <p className="text-sm text-text-secondary">
            {aiEnabled
              ? `No ${kind} review yet — generate one from your logged days.`
              : "AI reviews need a Gemini API key (free at aistudio.google.com)."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
