"use client";

/** Salah analytics — the app's heart. On-time / Jamaat / Qaza-owed at a
 *  glance, a per-prayer consistency breakdown, and why prayers slip. */
import type { PrayerName } from "@lifeos/shared-types";
import { motion } from "framer-motion";
import { Clock3, Moon, Users } from "lucide-react";
import type { PrayerStats } from "@/lib/analytics/prayers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LABELS: Record<PrayerName, string> = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

function StatTile({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: typeof Clock3;
  value: string;
  label: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 text-center">
      <Icon className="mx-auto h-4 w-4" style={{ color: tone }} />
      <p
        className="mt-1.5 font-mono text-2xl font-semibold tabular-nums"
        style={{ color: tone }}
      >
        {value}
      </p>
      <p className="text-[11px] text-text-secondary">{label}</p>
    </div>
  );
}

export function PrayerAnalytics({ stats }: { stats: PrayerStats }) {
  if (stats.totalLogged === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-text-secondary">
          Log your prayers to see your Salah analytics here.
        </CardContent>
      </Card>
    );
  }

  const ON = "hsl(var(--accent-success))";
  const QAZA = "hsl(var(--accent-warning))";
  const MISSED = "hsl(var(--accent-danger))";

  return (
    <div className="space-y-4">
      {/* headline stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatTile
          icon={Clock3}
          value={stats.onTimeRate != null ? `${stats.onTimeRate}%` : "—"}
          label="On time"
          tone={ON}
        />
        <StatTile
          icon={Users}
          value={stats.jamaatRate != null ? `${stats.jamaatRate}%` : "—"}
          label="With Jamaat"
          tone="hsl(var(--accent-primary))"
        />
        <StatTile
          icon={Moon}
          value={String(stats.qazaOwed)}
          label="Qaza to make up"
          tone={stats.qazaOwed > 0 ? MISSED : ON}
        />
      </div>

      {/* per-prayer consistency */}
      <Card>
        <CardHeader>
          <CardTitle>Per-prayer consistency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stats.perPrayer.map((p, i) => {
            const total = p.logged || 1;
            const segs = [
              { v: p.onTime, c: ON },
              { v: p.qaza, c: QAZA },
              { v: p.missed, c: MISSED },
            ];
            return (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-sm font-medium">
                  {LABELS[p.name]}
                </span>
                <div className="flex h-3 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                  {segs.map((s, idx) =>
                    s.v > 0 ? (
                      <motion.div
                        key={idx}
                        initial={{ width: 0 }}
                        animate={{ width: `${(s.v / total) * 100}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                        style={{ backgroundColor: s.c }}
                      />
                    ) : null,
                  )}
                </div>
                <span className="w-20 shrink-0 text-right font-mono text-xs tabular-nums text-text-secondary">
                  {p.onTime}
                  <span className="text-text-secondary/50">/{p.logged}</span>
                  {p.jamaat > 0 && (
                    <span className="ml-1 text-accent-primary">·{p.jamaat}🕌</span>
                  )}
                </span>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-text-secondary">
            <Legend color={ON} label="On time" />
            <Legend color={QAZA} label="Qaza" />
            <Legend color={MISSED} label="Missed" />
            <span>·  🕌 = with Jamaat</span>
          </div>
        </CardContent>
      </Card>

      {/* most missed + reasons */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Needs attention</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.mostMissed ? (
              <p className="text-sm leading-relaxed">
                <span className="font-semibold text-accent-danger">
                  {LABELS[stats.mostMissed.name]}
                </span>{" "}
                is your most-missed prayer ({stats.mostMissed.missed} missed).
                Protecting this one would lift your whole day.
              </p>
            ) : (
              <p className="text-sm text-accent-success">
                MashaAllah — no missed prayers in this range. Keep it up. 🤲
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Why they slip</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.reasons.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No reasons logged — add one when marking a prayer Qaza or missed.
              </p>
            ) : (
              <ul className="space-y-2">
                {stats.reasons.slice(0, 5).map((r) => {
                  const max = stats.reasons[0].count;
                  return (
                    <li key={r.reason} className="flex items-center gap-2 text-xs">
                      <span className="w-24 shrink-0 truncate text-text-secondary">
                        {r.reason}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                        <div
                          className="h-full rounded-full bg-accent-warning"
                          style={{ width: `${(r.count / max) * 100}%` }}
                        />
                      </div>
                      <span className="w-5 text-right font-mono tabular-nums">
                        {r.count}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
