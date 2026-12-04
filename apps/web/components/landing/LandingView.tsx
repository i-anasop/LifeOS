"use client";

import { motion } from "framer-motion";
import { LockKeyhole } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Button } from "@/components/ui/button";

const POINTS = [
  {
    title: "One honest day",
    text: "Log what mattered — food, salah, mood, focus — in about a minute.",
  },
  {
    title: "A clear score",
    text: "The day folds into a single number, weighted the way you decide.",
  },
  {
    title: "A quiet memory",
    text: "Notes stay encrypted on your device. Insights never become a feed.",
  },
];

export function LandingView() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 pb-16">
      <header className="flex items-center justify-between py-5">
        <Logo size={36} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.21, 1.02, 0.73, 1] }}
        className="flex flex-1 flex-col items-center justify-center pb-10 pt-8 text-center md:pt-16"
      >
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#18B566]/25 bg-surface/80 px-3 py-1 text-xs font-medium text-[#0d6b40] shadow-sm dark:text-[#8ee0b0]">
          <LockKeyhole className="h-3.5 w-3.5" />
          Private by design
        </span>
        <h1 className="max-w-xl font-display text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.045em] text-text-primary md:text-6xl">
          A quieter record of the days that shape you.
        </h1>
        <p className="mt-5 max-w-md text-balance text-base leading-relaxed text-text-secondary md:text-lg">
          Safar means journey. Log the day, see it clearly, and carry only what
          is worth remembering.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/login">Begin your Safar</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/login">I already have an account</Link>
          </Button>
        </div>
      </motion.section>

      <section className="grid gap-3 md:grid-cols-3">
        {POINTS.map((point) => (
          <div
            key={point.title}
            className="rounded-2xl border border-black/5 bg-surface/80 p-5 text-left shadow-card dark:border-white/10"
          >
            <h2 className="font-display text-base font-semibold tracking-tight">
              {point.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {point.text}
            </p>
          </div>
        ))}
      </section>

      <p className="pt-10 text-center text-xs text-text-secondary">
        Private by design. No feed, no sharing.
      </p>
    </main>
  );
}
