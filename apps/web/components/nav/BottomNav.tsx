"use client";

/**
 * Floating dock — icons only, on every screen size. Memory stays out of the
 * dock and is reached from Profile and Insights.
 */
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  CircleUserRound,
  LayoutDashboard,
  ListChecks,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const LINKS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/planner", label: "Planner", icon: ListChecks },
  { href: "/entry", label: "Log today", icon: Plus },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="mx-auto flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-[26px] border border-black/5 bg-white/85 px-2 py-2 shadow-[0_12px_40px_-16px_rgba(16,32,24,0.35)] backdrop-blur-xl scrollbar-none dark:border-white/10 dark:bg-[#121a16]/85"
    >
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-label={link.label}
              aria-current={active ? "page" : undefined}
              className="group relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              {active && (
                <motion.span
                  layoutId="dock"
                  className="absolute inset-1 rounded-2xl bg-[#18B566]/16"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <link.icon
                className={cn(
                  "relative z-10 h-[22px] w-[22px] transition-colors",
                  active
                    ? "text-[#0d6b40] dark:text-[#8ee0b0]"
                    : "text-[#3c4d44] group-hover:text-[#101814] dark:text-[#d5e6dc] dark:group-hover:text-white",
                )}
                strokeWidth={1.75}
              />
              {active && (
                <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#18B566]" />
              )}
            </Link>
          );
        })}
    </nav>
  );
}
