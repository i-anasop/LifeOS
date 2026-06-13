"use client";

/** Daily logging reminder settings (docs/ROADMAP.md Phase 3). */
import { BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  getReminderConfig,
  requestNotificationPermission,
  setReminderConfig,
} from "@/lib/reminders";

export function ReminderCard() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState("21:30");

  useEffect(() => {
    const config = getReminderConfig();
    setEnabled(config.enabled);
    setTime(config.time);
  }, []);

  async function toggle(next: boolean) {
    if (next) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        toast.warning(
          "Notifications blocked — you'll get an in-app reminder instead.",
        );
      }
    }
    setEnabled(next);
    setReminderConfig({ enabled: next, time });
  }

  function changeTime(next: string) {
    setTime(next);
    setReminderConfig({ enabled, time: next });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellRing className="h-4 w-4 text-accent-primary" />
          Daily reminder
        </CardTitle>
        <CardDescription>
          A nudge to log your day. Fires while LifeOS is open or installed as
          an app.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Label htmlFor="reminder-time" className="shrink-0">
            Remind me at
          </Label>
          <Input
            id="reminder-time"
            type="time"
            value={time}
            onChange={(e) => changeTime(e.target.value)}
            disabled={!enabled}
            className="w-32"
          />
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={toggle}
          aria-label="Enable daily reminder"
        />
      </CardContent>
    </Card>
  );
}
