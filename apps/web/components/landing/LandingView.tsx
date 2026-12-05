"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

function FittedWord({ word }: { word: string }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;
    const measure = () => setWidth(node.scrollWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [word]);

  return (
    <motion.span
      className="inline-block overflow-hidden align-middle text-left text-[#128a4e] dark:text-[#3dce86]"
      initial={false}
      animate={{ width: width ?? "auto" }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      data-rotating-word={word}
    >
      <span ref={textRef} className="inline-block whitespace-nowrap">
        {word}
      </span>
    </motion.span>
  );
}

function HeroCopy() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % WORDS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const word = WORDS[index];

  return (
    <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pb-8 pt-8 text-center sm:px-6 sm:pb-10 sm:pt-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-text-secondary">
        A private diary
      </p>
      <h1 className="mt-4 w-full font-display text-[2.15rem] font-semibold leading-[1.05] tracking-[-0.045em] text-text-primary sm:text-6xl sm:leading-[0.98] lg:text-[4.4rem]">
        <span className="sm:hidden">
          A quieter record of
          <br />
          <span className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap align-middle">
            your
            <LogoMark size={36} className="h-[0.72em] w-[0.72em]" />
            <FittedWord word={word} />
          </span>
        </span>
        <span className="hidden sm:inline">
          A quieter record of your{" "}
          <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap align-middle">
            <LogoMark size={42} className="h-[0.72em] w-[0.72em]" />
            <FittedWord word={word} />
          </span>
        </span>
      </h1>
      <p className="mx-auto mt-5 max-w-md text-balance text-base leading-relaxed text-text-secondary sm:text-lg">
        Nutrition, salah, mood and focus in one calm daily page.
      </p>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {WORDS.map((item, itemIndex) => (
          <li
            key={item}
            className={
              itemIndex === index
                ? "rounded-full bg-[#18B566] px-3 py-1 text-xs font-medium text-[#06281a]"
                : "rounded-full bg-black/[0.05] px-3 py-1 text-xs text-text-secondary dark:bg-white/[0.08]"
            }
          >
            {item}
          </li>
        ))}
      </ul>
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
        <p className="mt-3 text-xs text-text-secondary">A passkey to enter. No password to lose.</p>
      </div>
    </div>
  );
}

export function LandingView() {
  return (
    <div className="scrollbar-none relative isolate min-h-dvh overflow-x-hidden">
      <div className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
        <nav
          aria-label="Landing"
          className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 rounded-full border border-white/10 bg-[#101814] py-1.5 pl-3 pr-1.5 text-white shadow-[0_12px_40px_-18px_rgba(16,32,24,0.65)] dark:border-black/10 dark:bg-white dark:text-[#101814] sm:pl-4 sm:pr-2"
        >
          <Logo size={28} wordClassName="text-[1.05rem] text-current" />
          <div className="flex items-center gap-0.5 sm:gap-1">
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

      <main className="relative z-10 mx-auto flex max-w-[1200px] flex-col px-4 pb-20 sm:px-6">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.21, 1.02, 0.73, 1] }}
          className="relative mt-6"
        >
          <DawnField />
          <HeroCopy />
        </motion.section>

        <HeroPreview />

        <section className="mt-16 grid gap-3 md:grid-cols-3">
          {POINTS.map((point) => (
            <div
              key={point.title}
              className="rounded-2xl border border-black/5 bg-surface/80 p-5 text-left shadow-card dark:border-white/10"
            >
              <h2 className="font-display text-base font-semibold tracking-tight">{point.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{point.text}</p>
            </div>
          ))}
        </section>

        <p className="pt-12 text-center text-xs text-text-secondary">Private by design. No feed, no sharing.</p>
      </main>
    </div>
  );
}
