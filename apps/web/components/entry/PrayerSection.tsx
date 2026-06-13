"use client";

import {
  PRAYER_NAMES,
  type PrayerLog,
  type PrayerName,
  type PrayerStatus,
} from "@lifeos/shared-types";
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
  const statusFor = (name: PrayerName) =>
    prayers.find((p) => p.prayerName === name)?.status ?? null;

  const setStatus = (name: PrayerName, status: PrayerStatus | null) => {
    const rest = prayers.filter((p) => p.prayerName !== name);
    onChange(status ? [...rest, { prayerName: name, status }] : rest);
  };

  return (
    <div className="space-y-3">
      {PRAYER_NAMES.map((name) => (
        <div key={name} className="flex items-center gap-3">
          <span className="w-16 shrink-0 text-sm font-medium">{LABELS[name]}</span>
          <SegmentedControl
            ariaLabel={`${LABELS[name]} status`}
            options={STATUS_OPTIONS}
            value={statusFor(name)}
            onChange={(status) => setStatus(name, status)}
          />
        </div>
      ))}
    </div>
  );
}
