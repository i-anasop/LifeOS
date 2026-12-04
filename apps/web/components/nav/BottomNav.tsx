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

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[22px] border border-black/5 bg-white/80 px-1.5 py-1.5 shadow-[0_10px_40px_-12px_rgba(16,32,24,0.28)] backdrop-blur-xl scrollbar-none dark:border-white/10 dark:bg-[#121a16]/80"
      >
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-label={link.label}
              aria-current={active ? "page" : undefined}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            >
              {active && (
                <motion.span
                  layoutId="safar-dock"
                  className="absolute inset-0 rounded-2xl bg-[#18B566]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <link.icon
                className={cn(
                  "relative z-10 h-6 w-6",
                  active ? "text-white" : "text-[#3c4d44] dark:text-[#d5e6dc]",
                )}
                strokeWidth={active ? 2.25 : 1.75}
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
