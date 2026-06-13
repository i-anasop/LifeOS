/**
 * Prayer (Salah) analytics — the app's core purpose. Pure aggregation over a
 * set of days so the Analytics range toggle can recompute client-side.
 */
import { PRAYER_NAMES, type PrayerLog, type PrayerName } from "@lifeos/shared-types";

export interface PerPrayerStat {
  name: PrayerName;
  onTime: number;
  qaza: number;
  missed: number;
  jamaat: number;
  logged: number;
}

export interface PrayerStats {
  totalLogged: number;
  onTime: number;
  qaza: number;
  missed: number;
  jamaat: number;
  /** % of on-time prayers prayed in congregation (0–100, null if none on time). */
  jamaatRate: number | null;
  /** % of logged prayers that were on time (0–100, null if none logged). */
  onTimeRate: number | null;
  /** Missed prayers still to be made up (Qaza owed). */
  qazaOwed: number;
  perPrayer: PerPrayerStat[];
  /** Reasons given for qaza/missed, most frequent first. */
  reasons: { reason: string; count: number }[];
  mostMissed: PerPrayerStat | null;
}

export function computePrayerStats(
  days: { prayers: PrayerLog[] }[],
): PrayerStats {
  const per = new Map<PrayerName, PerPrayerStat>(
    PRAYER_NAMES.map((name) => [
      name,
      { name, onTime: 0, qaza: 0, missed: 0, jamaat: 0, logged: 0 },
    ]),
  );
  const reasonCounts = new Map<string, number>();
  let onTime = 0;
  let qaza = 0;
  let missed = 0;
  let jamaat = 0;

  for (const day of days) {
    for (const p of day.prayers ?? []) {
      const stat = per.get(p.prayerName);
      if (!stat) continue;
      stat.logged += 1;
      if (p.status === "on_time") {
        stat.onTime += 1;
        onTime += 1;
        if (p.jamaat) {
          stat.jamaat += 1;
          jamaat += 1;
        }
      } else if (p.status === "qaza") {
        stat.qaza += 1;
        qaza += 1;
      } else if (p.status === "missed") {
        stat.missed += 1;
        missed += 1;
      }
      if ((p.status === "qaza" || p.status === "missed") && p.reason) {
        reasonCounts.set(p.reason, (reasonCounts.get(p.reason) ?? 0) + 1);
      }
    }
  }

  const totalLogged = onTime + qaza + missed;
  const perPrayer = PRAYER_NAMES.map((n) => per.get(n)!);
  const mostMissed =
    perPrayer.reduce<PerPrayerStat | null>(
      (worst, s) => (s.missed > (worst?.missed ?? 0) ? s : worst),
      null,
    ) ?? null;

  return {
    totalLogged,
    onTime,
    qaza,
    missed,
    jamaat,
    jamaatRate: onTime > 0 ? Math.round((jamaat / onTime) * 100) : null,
    onTimeRate: totalLogged > 0 ? Math.round((onTime / totalLogged) * 100) : null,
    qazaOwed: missed,
    perPrayer,
    reasons: [...reasonCounts.entries()]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    mostMissed: mostMissed && mostMissed.missed > 0 ? mostMissed : null,
  };
}
