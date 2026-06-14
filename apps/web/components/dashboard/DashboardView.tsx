"use client";

/** Dashboard — docs/UI_DESIGN_SYSTEM.md: greeting + date + large ScoreRing,
 *  4 category mini-cards with sparklines, latest AI insight (glassmorphic),
 *  streak badges row, "This Week" mini summary. */
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  BrainCircuit,
  Dumbbell,
  Moon,
  PencilLine,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Sparkline } from "@/components/charts/Sparkline";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

  return (
    <div className="space-y-6">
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

      {/* Streaks */}
      <motion.section
        variants={stagger}
        initial="initial"
        animate="animate"
        custom={1}
        className="flex flex-wrap justify-center gap-2"
      >
        <StreakBadge count={data.streaks.logging} label="logging" />
        <StreakBadge count={data.streaks.prayer} label="prayer" />
        <StreakBadge count={data.streaks.gym} label="gym" />
      </motion.section>

      {/* Latest AI insight */}
      <motion.section variants={stagger} initial="initial" animate="animate" custom={2}>
        <InsightCard
          content={data.latestInsight?.content ?? null}
          date={data.latestInsight?.date}
          title={data.latestInsight?.title}
        />
      </motion.section>

      {/* What LifeOS knows about you (AI long-term profile) */}
      {data.aiProfile && (
        <motion.section variants={stagger} initial="initial" animate="animate" custom={3}>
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
            custom={3 + i}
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
      <motion.section variants={stagger} initial="initial" animate="animate" custom={7}>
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
