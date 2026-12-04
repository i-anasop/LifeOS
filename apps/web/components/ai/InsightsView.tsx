"use client";

import { motion } from "framer-motion";
import { BarChart3, History, Sparkles } from "lucide-react";
import Link from "next/link";
import { HeatmapCalendar, type HeatmapDatum } from "@/components/charts/HeatmapCalendar";
import { TrendChart, type TrendPoint } from "@/components/charts/TrendChart";
import { ChatPanel } from "@/components/ai/ChatPanel";
import { InsightCard } from "@/components/ai/InsightCard";
import { ReviewCard } from "@/components/ai/ReviewCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InsightItem {
  id: string;
  content: string;
  insightType: string;
  date: string;
}

interface ReviewBlock {
  text: string;
  period: string;
}

export function InsightsView({
  insights,
  scoreTrend,
  prayerHeatmap,
  today,
  weeklyReview,
  monthlyReview,
  aiEnabled,
}: {
  insights: InsightItem[];
  scoreTrend: TrendPoint[];
  prayerHeatmap: HeatmapDatum[];
  today: string;
  weeklyReview: ReviewBlock | null;
  monthlyReview: ReviewBlock | null;
  aiEnabled: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[1.7rem] font-semibold tracking-[-0.04em]">
            Insights
          </h1>
          <p className="mt-1 max-w-sm text-sm text-text-secondary">
            Reviews, a short trend, and the memory of how you&apos;ve been.
          </p>
        </div>
        <div className="flex gap-1">
          <Button asChild variant="ghost" size="sm">
            <Link href="/memory-timeline">
              <History className="h-4 w-4" />
              Memory
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/analytics">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </Link>
          </Button>
        </div>
      </div>

      {/* Ask LifeOS chat (RAG) */}
      <ChatPanel aiEnabled={aiEnabled} />

      {/* Periodic reviews */}
      <ReviewCard
        kind="weekly"
        review={weeklyReview?.text ?? null}
        period={weeklyReview?.period}
        aiEnabled={aiEnabled}
      />
      <ReviewCard
        kind="monthly"
        review={monthlyReview?.text ?? null}
        period={monthlyReview?.period}
        aiEnabled={aiEnabled}
      />

      <Card>
        <CardHeader>
          <CardTitle>Score trend · 30 days</CardTitle>
        </CardHeader>
        <CardContent>
          {scoreTrend.filter((p) => p.value != null).length >= 2 ? (
            <TrendChart data={scoreTrend} height={180} />
          ) : (
            <p className="py-8 text-center text-sm text-text-secondary">
              Log a few days to see your trend.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prayer consistency</CardTitle>
        </CardHeader>
        <CardContent>
          <HeatmapCalendar data={prayerHeatmap} endDate={today} weeks={16} />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold text-text-secondary">
          Daily insight feed
        </h2>
        {insights.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-primary/10">
              <Sparkles className="h-5 w-5 text-accent-primary" />
            </span>
            <div>
              <p className="font-medium">No insights yet</p>
              <p className="mt-1 max-w-xs text-sm text-text-secondary">
                Log your day and Safar will start noticing patterns across
                your prayers, gym, mood, and nutrition.
              </p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/entry">Log today</Link>
            </Button>
          </motion.div>
        ) : (
          insights.map((insight) => (
            <InsightCard
              key={insight.id}
              content={insight.content}
              date={insight.date}
            />
          ))
        )}
      </section>
    </div>
  );
}
