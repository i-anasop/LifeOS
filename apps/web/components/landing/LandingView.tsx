"use client";

/** Landing — hero, privacy promise, feature highlights, CTA
 *  (docs/UI_DESIGN_SYSTEM.md pages table). */
import { motion } from "framer-motion";
import {
  Brain,
  CalendarDays,
  Dumbbell,
  LockKeyhole,
  Moon,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { ScoreRing } from "@/components/dashboard/ScoreRing";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: UtensilsCrossed,
    title: "Nutrition",
    text: "Calories, protein, water — scored against your targets.",
  },
  {
    icon: Moon,
    title: "Prayers",
    text: "All five, every day. Streaks and consistency heatmaps.",
  },
  {
    icon: Dumbbell,
    title: "Gym",
    text: "Sessions, splits, and recovery patterns over time.",
  },
  {
    icon: Brain,
    title: "Productivity",
    text: "Deep work, goals, and focus — one honest number.",
  },
  {
    icon: Sparkles,
    title: "AI insights",
    text: "A perceptive daily observation, grounded in your own data.",
  },
  {
    icon: CalendarDays,
    title: "Your history",
    text: "Color-coded calendar of every day you've lived with intention.",
  },
];

export function LandingView() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.21, 1.02, 0.73, 1] }}
        className="flex flex-col items-center gap-6 pt-16 text-center md:pt-24"
      >
        <LogoMark size={72} className="rounded-[24%] shadow-glow" />
        <span className="flex items-center gap-2 rounded-full border border-accent-primary/30 bg-accent-primary/10 px-4 py-1.5 text-xs font-medium text-accent-primary">
          <LockKeyhole className="h-3 w-3" />
          Private by design — end-to-end encrypted
        </span>
        <h1 className="font-display text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
          Your life,
          <br />
          <span className="bg-mood-gradient bg-clip-text text-transparent">
            operating at 100
          </span>
        </h1>
        <p className="max-w-md text-balance text-base text-text-secondary">
          Log your day in 90 seconds — nutrition, prayers, gym, mood, and
          productivity. LifeOS scores it, remembers it, and tells you what it
          means.
        </p>
        <div className="flex items-center gap-3">
          <Button asChild size="lg">
            <Link href="/login">Get started</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">See the demo</Link>
          </Button>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="pt-4"
        >
          <ScoreRing score={87} label="today" size={190} />
        </motion.div>
      </motion.section>

      <section className="mt-20 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {FEATURES.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="rounded-lg border border-border bg-surface p-5 shadow-card"
          >
            <feature.icon className="h-5 w-5 text-accent-primary" />
            <h3 className="mt-3 font-display text-base font-semibold">
              {feature.title}
            </h3>
            <p className="mt-1 text-sm text-text-secondary">{feature.text}</p>
          </motion.div>
        ))}
      </section>

      <section className="mt-20 rounded-lg border border-border bg-surface p-8 text-center shadow-card">
        <LockKeyhole className="mx-auto h-6 w-6 text-accent-success" />
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">
          The privacy promise
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-text-secondary">
          Your notes are encrypted on your device with a key only you hold —
          we couldn&apos;t read them if we wanted to. AI insights are generated
          from ephemeral context that is never logged or retained. Export or
          erase everything with one click, anytime.
        </p>
      </section>

      <footer className="mt-16 text-center text-xs text-text-secondary">
        LifeOS — built for one user: you.
      </footer>
    </main>
  );
}
