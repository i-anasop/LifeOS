"use client";

import {
  PRAYER_NAMES,
  PRAYER_REASONS,
  type PrayerLog,
  type PrayerName,
  type PrayerStatus,
} from "@lifeos/shared-types";
import { Check, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { SegmentedControl } from "./SegmentedControl";

const LABELS: Record<PrayerName, string> = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

const STATUS_OPTIONS = [
  {
    value: "on_time" as PrayerStatus,
    label: "On time",
    activeClassName: "bg-accent-success/20 text-accent-success shadow",
  },
  {
    value: "qaza" as PrayerStatus,
    label: "Qaza",
    activeClassName: "bg-accent-warning/20 text-accent-warning shadow",
  },
  {
    value: "missed" as PrayerStatus,
    label: "Missed",
    activeClassName: "bg-accent-danger/20 text-accent-danger shadow",
  },
];

interface PrayerSectionProps {
  prayers: PrayerLog[];
  onChange: (prayers: PrayerLog[]) => void;
}

export function PrayerSection({ prayers, onChange }: PrayerSectionProps) {
  const get = (name: PrayerName) => prayers.find((p) => p.prayerName === name);

  const setPrayer = (name: PrayerName, patch: Partial<PrayerLog> | null) => {
    const rest = prayers.filter((p) => p.prayerName !== name);
    if (patch === null) {
      onChange(rest);
      return;
    }
    const existing = get(name);
    onChange([
      ...rest,
      { prayerName: name, status: "on_time", ...existing, ...patch } as PrayerLog,
    ]);
  };

  const setStatus = (name: PrayerName, status: PrayerStatus | null) => {
    if (status === null) {
      setPrayer(name, null);
      return;
    }
    // reset jamaat/reason that don't apply to the new status
    setPrayer(name, {
      status,
      jamaat: status === "on_time" ? get(name)?.jamaat ?? null : null,
      reason: status === "on_time" ? null : get(name)?.reason ?? null,
    });
  };

  const fillAll = (status: PrayerStatus, jamaat?: boolean) => {
    onChange(
      PRAYER_NAMES.map((prayerName) => ({
        prayerName,
        status,
        jamaat: status === "on_time" ? jamaat ?? null : null,
        reason: null,
      })),
    );
  };

  return (
    <div className="space-y-3">
      {/* quick-fill — one tap to log a whole common day */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-8 text-xs text-accent-success"
          onClick={() => fillAll("on_time", true)}
        >
          <Users className="h-3.5 w-3.5" />
          All with Jamaat
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-8 text-xs text-accent-success"
          onClick={() => fillAll("on_time")}
        >
          <Check className="h-3.5 w-3.5" />
          All on time
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 text-xs"
          onClick={() => onChange([])}
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>

      {PRAYER_NAMES.map((name) => {
        const prayer = get(name);
        return (
          <div key={name} className="rounded-md bg-surface-elevated/30 p-2.5">
            <div className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-sm font-medium">
                {LABELS[name]}
              </span>
              <SegmentedControl
                ariaLabel={`${LABELS[name]} status`}
                options={STATUS_OPTIONS}
                value={prayer?.status ?? null}
                onChange={(status) => setStatus(name, status)}
              />
            </div>

            {/* on time → jamaat or alone */}
            {prayer?.status === "on_time" && (
              <div className="mt-2 flex gap-1.5 pl-[76px]">
                {[
                  { val: true, label: "Jamaat", icon: Users },
                  { val: false, label: "Alone" },
                ].map((opt) => {
                  const active = (prayer.jamaat ?? null) === opt.val;
                  return (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() =>
                        setPrayer(name, { jamaat: active ? null : opt.val })
                      }
                      className={cn(
                        "flex min-h-[32px] items-center gap-1 rounded-full border px-3 text-xs font-medium transition-all",
                        active
                          ? "border-accent-success/50 bg-accent-success/15 text-accent-success"
                          : "border-border bg-surface text-text-secondary hover:text-text-primary",
                      )}
                    >
                      {opt.icon && <opt.icon className="h-3 w-3" />}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* qaza/missed → optional reason */}
            {(prayer?.status === "qaza" || prayer?.status === "missed") && (
              <div className="mt-2 flex flex-wrap gap-1.5 pl-[76px]">
                {PRAYER_REASONS.map((reason) => {
                  const active = prayer.reason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() =>
                        setPrayer(name, { reason: active ? null : reason })
                      }
                      className={cn(
                        "min-h-[30px] rounded-full border px-2.5 text-[11px] font-medium transition-all",
                        active
                          ? "border-accent-warning/50 bg-accent-warning/15 text-accent-warning"
                          : "border-border bg-surface text-text-secondary hover:text-text-primary",
                      )}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
