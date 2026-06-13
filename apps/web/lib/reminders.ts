"use client";

/**
 * Daily logging reminder (docs/ROADMAP.md Phase 3 "notification reminders").
 * Client-side: fires a Web Notification (toast fallback) at the chosen time
 * while LifeOS is open/installed. True push (app closed) needs a push
 * service and is out of free-tier scope — documented limitation.
 */
import { useEffect } from "react";
import { toast } from "sonner";

const CONFIG_KEY = "lifeos.reminder";
const FIRED_KEY = "lifeos.reminder.last-fired";

export interface ReminderConfig {
  enabled: boolean;
  /** HH:MM 24h, local time */
  time: string;
}

export function getReminderConfig(): ReminderConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) return JSON.parse(raw) as ReminderConfig;
  } catch {}
  return { enabled: false, time: "21:30" };
}

export function setReminderConfig(config: ReminderConfig) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {}
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
}

function fire() {
  const title = "Time to log your day";
  const body = "90 seconds is all it takes — keep the streak alive.";
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: "/icons/icon-192.png" });
      return;
    } catch {
      // some platforms require SW-based notifications — fall through
    }
  }
  toast(title, { description: body });
}

/** Mounted once in Providers — checks every 30s while the app is open. */
export function useDailyReminder() {
  useEffect(() => {
    const check = () => {
      const config = getReminderConfig();
      if (!config.enabled) return;
      const now = new Date();
      const today = now.toLocaleDateString("en-CA");
      const current =
        `${String(now.getHours()).padStart(2, "0")}:` +
        `${String(now.getMinutes()).padStart(2, "0")}`;
      if (current < config.time) return;
      try {
        if (localStorage.getItem(FIRED_KEY) === today) return;
        localStorage.setItem(FIRED_KEY, today);
      } catch {
        return;
      }
      fire();
    };
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);
}
