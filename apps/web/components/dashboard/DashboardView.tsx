"use client";

/** Dashboard — docs/UI_DESIGN_SYSTEM.md: greeting + date + large ScoreRing,
 *  4 category mini-cards with sparklines, latest AI insight (glassmorphic),
 *  streak badges row, "This Week" mini summary. */
import { motion } from "framer-motion";
import React, { type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  BrainCircuit,
  Dumbbell,
  Moon,
  PencilLine,
  Scale,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Sparkline } from "@/components/charts/Sparkline";
import { TrendChart } from "@/components/charts/TrendChart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
  initial: { opacity: 0, y: 12 },
  animate: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4, ease: [0.21, 1.02, 0.73, 1] },
  }),
};

export function DashboardView({
  data,
  name,
}: {
  data: DashboardData;
  name: string;
}) {
  const categories = [
    {
      label: "Nutrition",
      icon: UtensilsCrossed,
      score: data.todayCategories.nutrition,
      spark: data.sparklines.nutrition,
    },
    {
      label: "Prayers",
      icon: Moon,
      score: data.todayCategories.prayer,
      spark: data.sparklines.prayer,
    },
    {
      label: "Gym",
      icon: Dumbbell,
      score: data.todayCategories.gym,
      spark: data.sparklines.gym,
    },
    {
      label: "Productivity",
      icon: Brain,
      score: data.todayCategories.productivity,
      spark: data.sparklines.productivity,
    },
  ];

  // helper to render a compact icon trigger used in the top-left of the dashboard
  // Accept and forward event handlers so Radix's `asChild` can attach onClick/ref.
  const IconTrigger = React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }
  >(({ children, className, ...rest }, ref) => (
    <Button
      ref={ref}
      size="icon"
      variant="ghost"
      className={"h-10 w-10 p-2 " + (className ?? "")}
      {...rest}
    >
      {children}
    </Button>
  ));
  IconTrigger.displayName = "IconTrigger";

  return (
    <div className="space-y-6 relative">
      {/* Top-left quick access icons for Weight and Quran (open sheets) */}
      <div className="absolute left-4 top-4 z-30 flex flex-col gap-2">
        <Sheet>
          <SheetTrigger asChild>
            <IconTrigger>
              <Scale className="h-5 w-5 text-accent-primary" />
            </IconTrigger>
          </SheetTrigger>
          <SheetContent side="center">
            <SheetHeader>
              <SheetTitle>Weight — Current vs Goal</SheetTitle>
              <SheetDescription>
                A larger view of your weight trend and goal comparison.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4">
              <div className="rounded-lg bg-surface-elevated p-4">
                <TrendChart
                  data={data.weight.trend}
                  color="#10B981"
                  height={360}
                  yDomain={[
                    Math.max(0, ...(data.weight.trend.map((p) => p.value ?? 0))) - 2,
                    Math.max(...(data.weight.trend.map((p) => p.value ?? 0)), data.weight.goalKg ?? 0) + 2,
                  ]}
                  referenceValue={data.weight.goalKg ?? null}
                  referenceLabel={data.weight.goalKg != null ? "Goal" : undefined}
                />
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <Sheet>
          <SheetTrigger asChild>
            <IconTrigger>
              <BookOpen className="h-5 w-5 text-accent-success" />
            </IconTrigger>
          </SheetTrigger>
          <SheetContent side="center">
            <SheetHeader>
              <SheetTitle>Quran — Sequential Progress</SheetTitle>
              <SheetDescription>
                Full progress and recent readings in an expanded view.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4">
              <div className="rounded-lg bg-surface-elevated p-4">
                <TrendChart
                  data={data.quran.trend}
                  color="#22C55E"
                  height={360}
                  yDomain={[0, 100]}
                  referenceValue={100}
                  referenceLabel="100%"
                />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {/* Greeting + ScoreRing */}
      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={0}
        className="flex flex-col items-center gap-5 pt-2 text-center"
      >
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {greeting()}, <span className="capitalize">{name}</span>
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {formatDisplayDate(data.today)}
          </p>
        </div>
        <ScoreRing score={data.todayScore} label="today" />
        {!data.todayEntry && (
          <Button asChild size="lg" className="mt-1">
            <Link href="/entry">
              <PencilLine className="h-4 w-4" />
              Log your day
            </Link>
          </Button>
        )}
      </motion.section>

      <section className="grid gap-3 lg:grid-cols-2">
        {/* Weight and Quran are accessible via the top-left icon triggers and appear in sheets; they are intentionally not displayed inline on the dashboard */}
      </section>

      {/* Streaks */}
      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={3}
        className="flex flex-wrap justify-center gap-2"
      >
        <StreakBadge count={data.streaks.logging} label="logging" />
        <StreakBadge count={data.streaks.prayer} label="prayer" />
        <StreakBadge count={data.streaks.gym} label="gym" />
      </motion.section>

      {/* Latest AI insight */}
      <motion.section variants={stagger} initial="initial" animate="animate" custom={4}>
        <InsightCard
          content={data.latestInsight?.content ?? null}
          date={data.latestInsight?.date}
          title={data.latestInsight?.title}
        />
      </motion.section>

      {/* What LifeOS knows about you (AI long-term profile) */}
      {data.aiProfile && (
        <motion.section variants={stagger} initial="initial" animate="animate" custom={5}>
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-accent-primary" />
              <h2 className="font-display text-sm font-semibold">
                What LifeOS knows about you
              </h2>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
              {data.aiProfile}
            </p>
          </Card>
        </motion.section>
      )}

      {/* Category mini-cards */}
      <section className="grid grid-cols-2 gap-3">
        {categories.map((category, i) => (
          <motion.div
            key={category.label}
            variants={stagger}
            initial="initial"
            animate="animate"
            custom={6 + i}
          >
            <Card className="flex h-full flex-col gap-3 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                  <category.icon className="h-3.5 w-3.5" />
                  {category.label}
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <span
                  className="font-mono text-2xl font-semibold tabular-nums"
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

      {/* This Week summary */}
      <motion.section variants={stagger} initial="initial" animate="animate" custom={10}>
        <Card className="flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-text-secondary">
              This week
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className="font-mono text-3xl font-semibold tabular-nums"
                style={{ color: scoreColor(data.week.average) }}
              >
                {data.week.average ?? "–"}
              </span>
              {data.week.consistencyBonus > 0 && (
                <span className="text-sm font-medium text-accent-success">
                  +{data.week.consistencyBonus} consistency
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              {data.week.daysLogged} of 7 days logged
            </p>
          </div>
          <Button asChild variant="ghost" size="icon" aria-label="Open analytics">
            <Link href="/analytics">
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </Card>
      </motion.section>
    </div>
  );
}
