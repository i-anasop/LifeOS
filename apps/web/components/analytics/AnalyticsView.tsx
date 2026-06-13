"use client";

/** Analytics — docs/UI_DESIGN_SYSTEM.md: tabs per category, trend chart with
 *  30/90/365 toggle, correlation callouts + AI commentary, matrix view. */
import { motion } from "framer-motion";
import { Loader2, RefreshCcw, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TrendChart } from "@/components/charts/TrendChart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { computePrayerStats } from "@/lib/analytics/prayers";
import type { AnalyticsData } from "@/lib/services/analytics";
import { CorrelationMatrix } from "./CorrelationMatrix";
import { PrayerAnalytics } from "./PrayerAnalytics";

type Range = 30 | 90 | 365;

const CATEGORY_TABS = [
  { key: "nutrition", label: "Nutrition", color: "#34D399" },
  { key: "prayer", label: "Prayers", color: "#6366F1" },
  { key: "gym", label: "Gym", color: "#FBBF24" },
  { key: "mood", label: "Mood", color: "#EC4899" },
  { key: "productivity", label: "Productivity", color: "#818CF8" },
] as const;

function prettyFactor(name: string): string {
  return name.replace(/_/g, " ");
}

export function AnalyticsView({ data }: { data: AnalyticsData }) {
  const router = useRouter();
  const [range, setRange] = useState<Range>(90);
  const [running, setRunning] = useState(false);

  const visibleDays = useMemo(() => {
    const cutoff = new Date(data.today);
    cutoff.setDate(cutoff.getDate() - (range - 1));
    const from = cutoff.toISOString().slice(0, 10);
    return data.days.filter((d) => d.date >= from);
  }, [data.days, data.today, range]);

  const overallTrend = visibleDays.map((d) => ({ date: d.date, value: d.daily }));
  const prayerStats = useMemo(
    () => computePrayerStats(visibleDays),
    [visibleDays],
  );

  async function refreshCorrelations() {
    setRunning(true);
    try {
      const response = await fetch("/api/ai/correlations", { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed");
      toast.success("Correlation analysis updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Analytics
        </h1>
        <Tabs value={String(range)} onValueChange={(v) => setRange(Number(v) as Range)}>
          <TabsList className="h-9">
            <TabsTrigger value="30" className="px-2.5 text-xs">30d</TabsTrigger>
            <TabsTrigger value="90" className="px-2.5 text-xs">90d</TabsTrigger>
            <TabsTrigger value="365" className="px-2.5 text-xs">1y</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="w-full justify-start overflow-x-auto scrollbar-none">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          {CATEGORY_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Daily score</CardTitle>
            </CardHeader>
            <CardContent>
              {overallTrend.filter((p) => p.value != null).length >= 2 ? (
                <TrendChart data={overallTrend} height={200} />
              ) : (
                <p className="py-8 text-center text-sm text-text-secondary">
                  Not enough data in this range yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Correlation matrix</CardTitle>
              <CardDescription>
                How your categories move together, day by day.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CorrelationMatrix cells={data.matrix} />
            </CardContent>
          </Card>

          <Card className="glass-ai border-0">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent-primary" />
                  AI pattern findings
                </CardTitle>
                <CardDescription>
                  Cross-domain correlations from your last 30 days.
                </CardDescription>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={refreshCorrelations}
                disabled={running}
                aria-label="Refresh correlations"
              >
                {running ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCcw className="h-4 w-4" />
                )}
                Run
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.aiCorrelations.length === 0 ? (
                <p className="text-sm text-text-secondary">
                  No findings yet — run the analysis (requires a Gemini API
                  key and 10+ logged days).
                </p>
              ) : (
                data.aiCorrelations.map((c, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-start gap-3 rounded-md bg-surface/60 p-3"
                  >
                    {c.direction === "positive" ? (
                      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-accent-success" />
                    ) : (
                      <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-accent-danger" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-secondary">
                        {prettyFactor(c.factor_a)} × {prettyFactor(c.factor_b)} ·{" "}
                        <span className="font-mono tabular-nums">
                          {Math.round(c.strength * 100)}%
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed">{c.narrative}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {CATEGORY_TABS.map((tab) => {
          const trend = visibleDays.map((d) => ({
            date: d.date,
            value: d.categories[tab.key],
          }));
          const logged = trend.filter((p) => p.value != null);
          const avg = logged.length
            ? Math.round(
                logged.reduce((sum, p) => sum + (p.value as number), 0) /
                  logged.length,
              )
            : null;
          return (
            <TabsContent key={tab.key} value={tab.key} className="space-y-4">
              {tab.key === "prayer" && <PrayerAnalytics stats={prayerStats} />}
              <Card>
                <CardHeader className="flex-row items-baseline justify-between space-y-0">
                  <CardTitle>{tab.label} score</CardTitle>
                  <span className="font-mono text-2xl font-semibold tabular-nums" style={{ color: tab.color }}>
                    {avg ?? "–"}
                    <span className="ml-1 text-xs text-text-secondary">avg</span>
                  </span>
                </CardHeader>
                <CardContent>
                  {logged.length >= 2 ? (
                    <TrendChart data={trend} height={200} color={tab.color} />
                  ) : (
                    <p className="py-8 text-center text-sm text-text-secondary">
                      Not enough {tab.label.toLowerCase()} data in this range.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-text-secondary">
                    Related findings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const related = data.aiCorrelations.filter(
                      (c) =>
                        c.factor_a.includes(tab.key) ||
                        c.factor_b.includes(tab.key) ||
                        (tab.key === "prayer" &&
                          (c.factor_a.includes("prayer") || c.factor_b.includes("fajr"))),
                    );
                    return related.length ? (
                      <ul className="space-y-2">
                        {related.map((c, i) => (
                          <li key={i} className="text-sm leading-relaxed text-text-primary/90">
                            {c.narrative}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-text-secondary">
                        No AI findings touch this category yet.
                      </p>
                    );
                  })()}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
