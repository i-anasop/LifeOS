import type { DashboardData } from "@/lib/services/dashboard";

export interface DailyFocus {
  title: string;
  detail: string;
  href: string;
  cta: string;
}

/** One gentle next step, derived from today's score. Nothing is stored. */
export function dailyFocus(data: DashboardData): DailyFocus {
  if (!data.todayEntry) {
    return {
      title: "Today is still open",
      detail: "One honest log — about a minute — is the whole job.",
      href: "/entry",
      cta: "Log today",
    };
  }

  const areas: { label: string; score: number | null }[] = [
    { label: "Nutrition", score: data.todayCategories.nutrition },
    { label: "Prayers", score: data.todayCategories.prayer },
    { label: "Gym", score: data.todayCategories.gym },
    { label: "Focus", score: data.todayCategories.productivity },
    { label: "Mood", score: data.todayCategories.mood },
  ];
  const logged = areas.filter((area) => area.score != null);
  if (logged.length === 0) {
    return {
      title: "The day is saved",
      detail: "Add one more section while it is still fresh.",
      href: "/entry",
      cta: "Add a section",
    };
  }
  const weakest = [...logged].sort((a, b) => (a.score ?? 0) - (b.score ?? 0))[0];
  if ((weakest.score ?? 100) >= 80) {
    return {
      title: "A strong day",
      detail: "Nothing is asking for attention. Protect the streak, then rest.",
      href: "/calendar",
      cta: "See the month",
    };
  }
  return {
    title: `Gentle focus · ${weakest.label}`,
    detail: `That is the soft spot today (${weakest.score}). A small step there moves the whole day.`,
    href: "/entry",
    cta: "Adjust today",
  };
}
