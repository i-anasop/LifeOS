"use client";

/**
 * Bottom tab navigation (mobile) + side rail (desktop) —
 * docs/UI_DESIGN_SYSTEM.md mobile requirements: Dashboard, Entry (center,
 * prominent), Calendar, Insights, Profile. 44px+ targets, safe-area aware.
 */
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  CircleUserRound,
  History,
  LayoutDashboard,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/entry", label: "Log", icon: Plus, primary: true },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
] as const;

// Desktop rail shows the full map, including V2 pages
const DESKTOP_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/entry", label: "Daily Entry", icon: Plus },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/memory-timeline", label: "Memory", icon: History },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/85 backdrop-blur-xl pb-safe md:hidden">
        <div className="mx-auto flex h-16 max-w-md items-stretch justify-around px-2">
          {TABS.map((tab) => {
            const active = pathname.startsWith(tab.href);
            if ("primary" in tab && tab.primary) {
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-label={tab.label}
                  className="flex w-14 items-center justify-center"
                >
                  <motion.span
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                      "flex h-12 w-12 -translate-y-3 items-center justify-center rounded-full bg-accent-primary text-white shadow-glow transition-colors",
                      active && "bg-accent-primary/90 ring-2 ring-accent-primary/40",
                    )}
                  >
                    <tab.icon className="h-6 w-6" />
                  </motion.span>
                </Link>
              );
            }
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex min-w-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                  active ? "text-accent-primary" : "text-text-secondary",
                )}
              >
                <tab.icon className="h-5 w-5" />
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-accent-primary"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop side rail */}
      <nav className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-surface/50 p-4 md:flex">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2 px-2 pt-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-mood-gradient shadow-glow">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            LifeOS
          </span>
        </Link>
        <div className="flex flex-col gap-1">
          {DESKTOP_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent-primary/10 text-accent-primary"
                    : "text-text-secondary hover:bg-surface-elevated hover:text-text-primary",
                )}
              >
                <link.icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
