"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { DawnField } from "@/components/landing/DawnField";
import { HeroPreview } from "@/components/landing/HeroPreview";

const WORDS = ["salah", "mood", "focus", "nutrition"] as const;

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

function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % WORDS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="inline-grid min-w-[9.2ch] text-left text-[#128a4e] dark:text-[#3dce86]">
      <span key={WORDS[index]} className="col-start-1 row-start-1">
        {WORDS[index]}
      </span>
    </span>
  );
}

export function LandingView() {
  return (
    <div className="relative isolate min-h-dvh">
      <DawnField />
      <div className="sticky top-0 z-30 px-3 pt-3 sm:px-4 sm:pt-4">
        <nav
          aria-label="Landing"
          className="mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-white/10 bg-[#101814] py-1 pl-2 pr-1.5 text-white shadow-[0_12px_40px_-18px_rgba(16,32,24,0.65)] dark:border-black/10 dark:bg-white dark:text-[#101814] sm:gap-2 sm:pl-2.5 sm:pr-2"
        >
          <Logo size={28} wordClassName="text-[1.05rem] text-current" />
          <div className="ml-1 flex items-center gap-0.5 sm:ml-3 sm:gap-1">
            <ThemeToggle className="h-9 w-9 border-white/15 bg-white/10 text-white shadow-none dark:border-black/10 dark:bg-black/5 dark:text-[#101814]" />
            <Link
              href="/login"
              className="rounded-full px-2.5 py-2 text-sm text-white/80 hover:text-white dark:text-[#101814]/70 dark:hover:text-[#101814] sm:px-3"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-white px-3 py-2 text-sm font-medium text-[#101814] dark:bg-[#101814] dark:text-white sm:px-3.5"
            >
              Get started
            </Link>
          </div>
        </nav>
      </div>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col px-4 pb-20 sm:px-6">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.21, 1.02, 0.73, 1] }}
          className="mx-auto min-w-0 max-w-3xl pb-10 pt-12 text-center sm:pt-16"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-text-secondary">
            A private diary
          </p>
          <h1 className="mt-4 font-display text-[2.15rem] font-semibold leading-[1.05] tracking-[-0.045em] text-text-primary sm:text-6xl sm:leading-[0.98] lg:text-[4.4rem]">
            <span className="sm:hidden">
              A quieter record of
              <br />
              <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap align-middle">
                your
                <LogoMark size={36} className="h-[0.72em] w-[0.72em]" />
                <RotatingWord />
              </span>
            </span>
            <span className="hidden sm:inline">
              A quieter record of your{" "}
              <span className="inline-flex items-center gap-2 whitespace-nowrap align-middle">
                <LogoMark size={42} className="h-[0.72em] w-[0.72em]" />
                <RotatingWord />
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-balance text-base leading-relaxed text-text-secondary sm:text-lg">
            Log the day, see it clearly, and carry only what is worth remembering.
          </p>
          <div className="mt-8">
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-[#101814] px-6 py-3 text-sm font-medium text-white shadow-[0_10px_30px_-16px_rgba(16,32,24,0.8)] dark:bg-white dark:text-[#101814]"
            >
              Get started
              <span aria-hidden className="ml-2">
                →
              </span>
            </Link>
            <p className="mt-3 text-xs text-text-secondary">
              A passkey to enter. No password to lose.
            </p>
          </div>
        </motion.section>

        <HeroPreview />

        <section className="mt-16 grid gap-3 md:grid-cols-3">
          {POINTS.map((point) => (
            <div
              key={point.title}
              className="rounded-2xl border border-black/5 bg-surface/80 p-5 text-left shadow-card dark:border-white/10"
            >
              <h2 className="font-display text-base font-semibold tracking-tight">
                {point.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{point.text}</p>
            </div>
          ))}
        </section>

        <p className="pt-12 text-center text-xs text-text-secondary">
          Private by design. No feed, no sharing.
        </p>
      </main>
    </div>
  );
}
