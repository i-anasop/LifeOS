"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Brain,
  BrainCircuit,
  Dumbbell,
  Moon,
  Scale,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Sparkline } from "@/components/charts/Sparkline";
import { TrendChart } from "@/components/charts/TrendChart";
import { FeedbackButton } from "@/components/dashboard/FeedbackButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { dailyFocus } from "@/lib/focus";
import type { DashboardData } from "@/lib/services/dashboard";
import { formatDisplayDate } from "@/lib/utils/dates";
import { ScoreRing, scoreColor } from "./ScoreRing";
import { StreakBadge } from "./StreakBadge";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const stagger = {
  initial: { opacity: 0, y: 10 },
  animate: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.35, ease: [0.21, 1.02, 0.73, 1] },
  }),
};

export function DashboardView({
  data,
  name,
}: {
  data: DashboardData;
  name: string;
}) {
  const focus = dailyFocus(data);
  const categories = [
    { label: "Nutrition", icon: UtensilsCrossed, score: data.todayCategories.nutrition, spark: data.sparklines.nutrition },
    { label: "Prayers", icon: Moon, score: data.todayCategories.prayer, spark: data.sparklines.prayer },
    { label: "Gym", icon: Dumbbell, score: data.todayCategories.gym, spark: data.sparklines.gym },
    { label: "Focus", icon: Brain, score: data.todayCategories.productivity, spark: data.sparklines.productivity },
  ];

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-text-secondary">{formatDisplayDate(data.today)}</p>
          <h1 className="mt-1 font-display text-[1.7rem] font-semibold tracking-[-0.04em]">
            {greeting()}, <span className="capitalize">{name}</span>
          </h1>
        </div>
        <FeedbackButton />
      </header>

      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={0}
        className="flex flex-col gap-4 rounded-3xl bg-[#18B566] px-5 py-4 text-[#06281a] shadow-glow sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#06281a]/70">
            Today&apos;s focus
          </p>
          <p className="mt-1 font-display text-lg font-semibold tracking-tight">{focus.title}</p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-[#06281a]/80">{focus.detail}</p>
        </div>
        <Button asChild variant="secondary" size="sm" className="shrink-0 bg-white">
          <Link href={focus.href}>{focus.cta}</Link>
        </Button>
      </motion.section>

      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={1}
        className="flex flex-col items-center gap-2"
      >
        <ScoreRing score={data.todayScore} label="today" size={156} />
        {data.todayScore == null && (
          <p className="text-xs font-medium text-text-secondary">Not logged yet</p>
        )}
        <p className="text-sm text-text-secondary">
          {data.week.daysLogged} of 7 days logged
          {data.week.average != null ? ` · week ${data.week.average}` : ""}
          {data.week.consistencyBonus > 0 ? ` · +${data.week.consistencyBonus} consistency` : ""}
        </p>
      </motion.section>

      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={2}
        className="flex flex-wrap justify-center gap-2"
      >
        <StreakBadge count={data.streaks.logging} label="logging" />
        <StreakBadge count={data.streaks.prayer} label="prayer" />
        <StreakBadge count={data.streaks.gym} label="gym" />
      </motion.section>

      <section className="grid grid-cols-2 gap-3">
        {categories.map((category, i) => (
          <motion.div key={category.label} variants={stagger} initial="initial" animate="animate" custom={3 + i}>
            <Card className="flex h-full flex-col gap-3 p-4">
              <span className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                <category.icon className="h-3.5 w-3.5" />
                {category.label}
              </span>
              <div className="flex items-end justify-between gap-2">
                <span
                  className="font-mono text-3xl font-semibold tabular-nums tracking-tight"
                  style={{ color: scoreColor(category.score) }}
                >
                  {category.score ?? "–"}
                </span>
                <Sparkline values={category.spark} />
              </div>
            </Card>
          </motion.div>
        ))}
      </section>

      <motion.section variants={stagger} initial="initial" animate="animate" custom={7}>
        <InsightCard
          content={data.latestInsight?.content ?? null}
          date={data.latestInsight?.date}
          title={data.latestInsight?.title ?? "Today, in one line"}
        />
      </motion.section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Sheet>
          <SheetTrigger asChild>
            <button type="button" className="rounded-2xl border border-border bg-surface p-4 text-left shadow-card">
              <span className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                <Scale className="h-3.5 w-3.5" /> Weight
              </span>
              <span className="mt-2 block font-mono text-2xl font-semibold tabular-nums">
                {data.weight.currentKg ?? "–"}
                <span className="ml-1 text-sm font-sans font-medium text-text-secondary">kg</span>
              </span>
              <span className="mt-1 block text-xs text-text-secondary">
                {data.weight.goalKg != null ? `Goal ${data.weight.goalKg} kg` : "Open the trend"}
              </span>
            </button>
          </SheetTrigger>
          <SheetContent side="center">
            <SheetHeader>
              <SheetTitle>Weight</SheetTitle>
              <SheetDescription>Where you are, against the goal.</SheetDescription>
            </SheetHeader>
            <div className="mt-4 rounded-2xl bg-surface-elevated p-4">
              <TrendChart
                data={data.weight.trend}
                color="#18B566"
                height={280}
                yDomain={[
                  Math.max(0, ...(data.weight.trend.map((p) => p.value ?? 0))) - 2,
                  Math.max(...(data.weight.trend.map((p) => p.value ?? 0)), data.weight.goalKg ?? 0) + 2,
                ]}
                referenceValue={data.weight.goalKg ?? null}
                referenceLabel={data.weight.goalKg != null ? "Goal" : undefined}
              />
            </div>
          </SheetContent>
        </Sheet>

        <Sheet>
          <SheetTrigger asChild>
            <button type="button" className="rounded-2xl border border-border bg-surface p-4 text-left shadow-card">
              <span className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                <BookOpen className="h-3.5 w-3.5" /> Quran
              </span>
              <span className="mt-2 block font-mono text-2xl font-semibold tabular-nums">
                {data.quran.progressPercent ?? "–"}
                <span className="ml-1 text-sm font-sans font-medium text-text-secondary">%</span>
              </span>
              <span className="mt-1 block text-xs text-text-secondary">
                {data.quran.latestReading ?? `${data.quran.totalAyahsRead} ayahs read`}
              </span>
            </button>
          </SheetTrigger>
          <SheetContent side="center">
            <SheetHeader>
              <SheetTitle>Quran</SheetTitle>
              <SheetDescription>Sequential progress through the mushaf.</SheetDescription>
            </SheetHeader>
            <div className="mt-4 rounded-2xl bg-surface-elevated p-4">
              <TrendChart
                data={data.quran.trend}
                color="#18B566"
                height={280}
                yDomain={[0, 100]}
                referenceValue={100}
                referenceLabel="100%"
              />
            </div>
          </SheetContent>
        </Sheet>
      </section>

      {data.aiProfile && (
        <Card className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-accent-primary" />
            <h2 className="font-display text-sm font-semibold">What Safar remembers</h2>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
            {data.aiProfile}
          </p>
        </Card>
      )}

      <Card className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
            This week
          </p>
          <p
            className="mt-1 font-mono text-4xl font-semibold tabular-nums"
            style={{ color: scoreColor(data.week.average) }}
          >
            {data.week.average ?? "–"}
          </p>
        </div>
        <Button asChild variant="ghost" size="icon" aria-label="Open analytics">
          <Link href="/analytics">
            <ArrowRight className="h-5 w-5" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
