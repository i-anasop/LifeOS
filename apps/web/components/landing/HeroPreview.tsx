import { LogoMark } from "@/components/brand/Logo";

const SECTIONS = [
  { label: "Nutrition", detail: "2,400 kcal", active: true },
  { label: "Salah", detail: "5 on time" },
  { label: "Mood", detail: "Settled" },
  { label: "Focus", detail: "3h deep work" },
  { label: "Quran", detail: "Al-A'la" },
  { label: "Notes", detail: "On this device" },
];

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

const FACTS = [
  { label: "Calories", value: "2,400" },
  { label: "Protein", value: "130g" },
  { label: "Salah", value: "5 on time" },
  { label: "Mood", value: "Good" },
  { label: "Focus", value: "8 / 10" },
];

/** A still preview of a Sahar day. It is not a live account. */
export function HeroPreview() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-black/[0.08] bg-[#e7eee9] shadow-[0_40px_90px_-48px_rgba(16,32,24,0.55)] dark:border-white/10 dark:bg-[#101815] dark:shadow-[0_40px_90px_-48px_rgba(0,0,0,0.7)]">
      <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3 dark:border-white/10 sm:px-5">
        <div className="flex items-center gap-2">
          <LogoMark size={22} />
          <span className="text-sm font-medium">Friday</span>
        </div>
        <span className="text-xs text-text-secondary">One honest day</span>
      </div>

      <div className="grid lg:grid-cols-[196px_minmax(0,1fr)_210px]">
        <aside className="hidden border-r border-black/[0.06] p-4 dark:border-white/10 lg:block">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            In the day
          </p>
          <ul className="mt-3 space-y-1">
            {SECTIONS.map((section) => (
              <li key={section.label}>
                <div
                  className={
                    section.active
                      ? "rounded-xl bg-white px-3 py-2 shadow-sm dark:bg-[#1a2620]"
                      : "rounded-xl px-3 py-2"
                  }
                >
                  <p className="text-sm font-medium">{section.label}</p>
                  <p className="text-xs text-text-secondary">{section.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 p-3 sm:p-5">
          <div className="mb-3 flex flex-wrap gap-2 lg:hidden">
            {SECTIONS.map((section) => (
              <span
                key={section.label}
                className={
                  section.active
                    ? "shrink-0 rounded-full bg-[#18B566] px-3 py-1 text-xs font-medium text-[#06281a]"
                    : "shrink-0 rounded-full bg-white px-3 py-1 text-xs text-text-secondary dark:bg-[#1a2620]"
                }
              >
                {section.label}
              </span>
            ))}
          </div>

          <div className="rounded-[22px] bg-white p-4 shadow-sm dark:bg-[#0c1411] sm:p-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
              <div
                className="relative grid h-[7.5rem] w-[7.5rem] shrink-0 place-items-center rounded-full"
                style={{
                  background:
                    "conic-gradient(#18B566 0 292deg, rgba(24,181,102,0.16) 292deg 360deg)",
                }}
                aria-hidden
              >
                <div className="grid h-[6rem] w-[6rem] place-items-center rounded-full bg-white dark:bg-[#0c1411]">
                  <span className="font-mono text-4xl font-semibold tabular-nums tracking-tight">
                    81
                  </span>
                </div>
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0d6b40] dark:text-[#8ee0b0]">
                  Today
                </p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.04em]">
                  Still a clear day
                </p>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Fajr on time, protein met, and a long stretch of focus.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-5 gap-1.5">
              {PRAYERS.map((name) => (
                <div
                  key={name}
                  className="rounded-xl bg-[#18B566]/10 px-1 py-2 text-center"
                >
                  <span className="mx-auto mb-1 block h-1.5 w-1.5 rounded-full bg-[#18B566]" />
                  <span className="block truncate text-[10px] font-medium leading-tight sm:text-xs">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="hidden border-l border-black/[0.06] p-4 dark:border-white/10 lg:block">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            How it went
          </p>
          <ul className="mt-3 space-y-2">
            {FACTS.map((fact) => (
              <li
                key={fact.label}
                className="rounded-xl bg-white px-3 py-2.5 dark:bg-[#1a2620]"
              >
                <p className="text-[11px] text-text-secondary">{fact.label}</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{fact.value}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
