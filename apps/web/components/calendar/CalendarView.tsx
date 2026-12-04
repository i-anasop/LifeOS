"use client";

/** Calendar — docs/UI_DESIGN_SYSTEM.md: month grid color-coded by score,
 *  tap day → bottom sheet breakdown, heatmap basis toggle. */
import type { CategoryScores, GymStatus, Mood } from "@lifeos/shared-types";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  History,
  Moon,
  PencilLine,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { scoreColor } from "@/components/dashboard/ScoreRing";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/cn";
import { formatDisplayDate } from "@/lib/utils/dates";

export interface CalendarDay {
  date: string;
  daily: number | null;
  categories: CategoryScores;
  calories?: number | null;
  proteinG?: number | null;
  mood?: Mood | null;
  prayersOnTime?: number;
  prayersLogged?: number;
  gymStatus?: GymStatus | null;
  updatedAt?: string;
}

type Basis = "overall" | "prayer" | "gym" | "mood";

const MOOD_EMOJI: Record<Mood, string> = {
  excellent: "😄",
  good: "🙂",
  neutral: "😐",
  bad: "😞",
  very_bad: "😣",
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function cellValue(day: CalendarDay | undefined, basis: Basis): number | null {
  if (!day) return null;
  if (basis === "overall") return day.daily;
  return day.categories[basis];
}

function cellBackground(value: number | null): string {
  if (value == null) return "hsl(var(--surface-elevated) / 0.5)";
  // red→green gradient by score
  if (value >= 85) return "hsl(var(--accent-success) / 0.9)";
  if (value >= 70) return "hsl(var(--accent-success) / 0.55)";
  if (value >= 55) return "hsl(var(--accent-primary) / 0.5)";
  if (value >= 40) return "hsl(var(--accent-warning) / 0.5)";
  return "hsl(var(--accent-danger) / 0.5)";
}

export function CalendarView({
  days,
  today,
}: {
  days: CalendarDay[];
  today: string;
}) {
  const router = useRouter();
  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const [monthCursor, setMonthCursor] = useState(today.slice(0, 7)); // YYYY-MM
  const [basis, setBasis] = useState<Basis>("overall");
  const [selected, setSelected] = useState<CalendarDay | null>(null);

  const { cells, monthLabel } = useMemo(() => {
    const [year, month] = monthCursor.split("-").map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const leadingBlanks = (first.getUTCDay() + 6) % 7; // Monday-start

    const list: (string | null)[] = Array(leadingBlanks).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(
        `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      );
    }
    return {
      cells: list,
      monthLabel: first.toLocaleString("en", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    };
  }, [monthCursor]);

  const shiftMonth = (delta: number) => {
    const [year, month] = monthCursor.split("-").map(Number);
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    setMonthCursor(next.toISOString().slice(0, 7));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-[1.7rem] font-semibold tracking-[-0.04em]">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-text-secondary">A month of days, colored by how they went.</p>
        </div>
        <Tabs value={basis} onValueChange={(v) => setBasis(v as Basis)}>
          <TabsList className="h-9">
            <TabsTrigger value="overall" className="px-2.5 text-xs">All</TabsTrigger>
            <TabsTrigger value="prayer" className="px-2.5 text-xs">Prayer</TabsTrigger>
            <TabsTrigger value="gym" className="px-2.5 text-xs">Gym</TabsTrigger>
            <TabsTrigger value="mood" className="px-2.5 text-xs">Mood</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="font-display text-base font-semibold">{monthLabel}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => shiftMonth(1)}
            disabled={monthCursor >= today.slice(0, 7)}
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAYS.map((weekday, i) => (
            <span
              key={`${weekday}-${i}`}
              className="pb-1 text-center text-[10px] font-medium text-text-secondary"
            >
              {weekday}
            </span>
          ))}
          {cells.map((date, i) => {
            if (!date) return <span key={`blank-${i}`} />;
            const day = byDate.get(date);
            const value = cellValue(day, basis);
            const isFuture = date > today;
            const isToday = date === today;
            return (
              <div key={date} className="group relative">
                <motion.button
                  type="button"
                  disabled={isFuture}
                  onClick={() =>
                    day ? setSelected(day) : router.push(`/entry?date=${date}`)
                  }
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.008, duration: 0.2 }}
                  className={cn(
                    "relative flex aspect-square min-h-[40px] w-full items-center justify-center rounded-[22%] text-xs font-medium transition-transform",
                    !isFuture && "cursor-pointer hover:scale-105 active:scale-95",
                    isToday && "ring-2 ring-accent-primary ring-offset-2 ring-offset-surface",
                  )}
                  style={{
                    backgroundColor: isFuture || value == null
                      ? "hsl(var(--surface-elevated))"
                      : cellBackground(value),
                  }}
                  aria-label={`${date}${value != null ? `, score ${value}` : ", not logged"}`}
                >
                  <span
                    className={cn(
                      value != null && value >= 70 ? "text-background" : "text-text-primary",
                      isFuture && "text-text-secondary/55",
                      !day && !isFuture && "text-text-secondary/70",
                    )}
                  >
                    {Number(date.slice(8))}
                  </span>
                </motion.button>
                {day && <DayHoverCard day={day} />}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-end gap-1.5 text-[10px] text-text-secondary">
          Less
          {[null, 30, 50, 60, 75, 90].map((v, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ backgroundColor: cellBackground(v) }}
            />
          ))}
          More
        </div>
      </div>

      {/* Day breakdown bottom sheet */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="bottom">
          {selected && (
            <div className="mx-auto w-full max-w-md">
              <SheetHeader>
                <SheetTitle>{formatDisplayDate(selected.date)}</SheetTitle>
                <SheetDescription>
                  Daily score breakdown
                </SheetDescription>
              </SheetHeader>
              <div className="mt-4 flex items-center justify-between rounded-md bg-surface-elevated/60 p-4">
                <span className="text-sm text-text-secondary">Overall</span>
                <span
                  className="font-mono text-3xl font-semibold tabular-nums"
                  style={{ color: scoreColor(selected.daily) }}
                >
                  {selected.daily ?? "–"}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {(
                  [
                    ["Nutrition", selected.categories.nutrition],
                    ["Prayers", selected.categories.prayer],
                    ["Gym", selected.categories.gym],
                    ["Productivity", selected.categories.productivity],
                    ["Mood", selected.categories.mood],
                  ] as const
                ).map(([label, score]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-24 text-sm text-text-secondary">{label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: scoreColor(score) }}
                        initial={{ width: 0 }}
                        animate={{ width: `${score ?? 0}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-sm tabular-nums">
                      {score ?? "–"}
                    </span>
                  </div>
                ))}
              </div>
              <Button asChild variant="secondary" className="mt-5 w-full">
                <Link href={`/entry?date=${selected.date}`}>
                  <PencilLine className="h-4 w-4" />
                  Edit this day
                </Link>
              </Button>
              {selected.updatedAt && (
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-text-secondary">
                  <History className="h-3 w-3" />
                  Last edited {formatEditedAt(selected.updatedAt)}
                </p>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** "today at 3:42 PM" / "Jun 12, 9:10 AM" for the day's last-edited line. */
function formatEditedAt(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay
    ? `today at ${time}`
    : `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}, ${time}`;
}

/** Desktop hover preview — small, icon-driven summary of a logged day (P2). */
function DayHoverCard({ day }: { day: CalendarDay }) {
  const rows: { icon: typeof Flame; text: string; tone?: string }[] = [];
  if (day.daily != null) {
    rows.push({
      icon: Flame,
      text: `Score ${day.daily}`,
      tone: scoreColor(day.daily),
    });
  }
  if (day.calories != null || day.proteinG != null) {
    rows.push({
      icon: UtensilsCrossed,
      text: [
        day.calories != null ? `${day.calories} kcal` : null,
        day.proteinG != null ? `${day.proteinG}g protein` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    });
  }
  if (day.prayersLogged) {
    rows.push({
      icon: Moon,
      text: `${day.prayersOnTime ?? 0}/${day.prayersLogged} prayers on time`,
    });
  }
  if (day.gymStatus) {
    rows.push({
      icon: Dumbbell,
      text:
        day.gymStatus === "completed"
          ? "Gym completed"
          : day.gymStatus === "rest_day"
            ? "Rest day"
            : "Gym missed",
    });
  }

  if (rows.length === 0) return null;

  return (
    <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-44 -translate-x-1/2 rounded-lg border border-border bg-surface-elevated p-3 text-left shadow-card md:group-hover:block">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold">
          {formatDisplayDate(day.date)}
        </span>
        {day.mood && <span className="text-sm">{MOOD_EMOJI[day.mood]}</span>}
      </div>
      <ul className="space-y-1">
        {rows.map((r, i) => (
          <li key={i} className="flex items-center gap-1.5 text-[11px] text-text-secondary">
            <r.icon className="h-3 w-3 shrink-0" style={r.tone ? { color: r.tone } : undefined} />
            {r.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
