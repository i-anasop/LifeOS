"use client";

/** Profile — identity (avatar, name), goals summary, data export/delete,
 *  sign out (docs/UI_DESIGN_SYSTEM.md Profile page). */
import {
  Check,
  Download,
  Dumbbell,
  Flame,
  Globe,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Settings,
  Target,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useKeyStore } from "@/lib/encryption/key-store";
import { cn } from "@/lib/utils/cn";
import { Avatar } from "./Avatar";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

const AVATAR_CHOICES = [
  "🌙", "⭐", "🕌", "📿", "🤲", "📖", "💪", "🏋️", "🏃", "🥗", "☀️", "🌿",
];

export function ProfileView({
  email,
  timezone,
  displayName,
  avatar,
  isDemo,
  goals,
}: {
  email: string;
  timezone: string;
  displayName: string | null;
  avatar: string | null;
  isDemo: boolean;
  goals: {
    calorieTarget: number | null;
    proteinTarget: number | null;
    gymDaysPerWeek: number | null;
  };
}) {
  const router = useRouter();
  const lock = useKeyStore((s) => s.lock);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(displayName ?? "");
  const [emoji, setEmoji] = useState(avatar ?? "");
  const [tz, setTz] = useState(timezone);

  const shownName = displayName?.trim() || email.split("@")[0];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    lock();
    router.push("/login");
    router.refresh();
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: name.trim() || null,
          avatar: emoji || null,
          timezone: tz.trim() || undefined,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success("Profile updated");
      setEditing(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    setName(displayName ?? "");
    setEmoji(avatar ?? "");
    setTz(timezone);
    setEditing(false);
  }

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Profile
      </h1>

      {/* Identity */}
      <Card>
        <CardContent className="pt-6">
          {!editing ? (
            <div className="flex items-center gap-4">
              <Avatar avatar={avatar} name={displayName} email={email} size={68} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate font-display text-xl font-semibold capitalize">
                    {shownName}
                  </h2>
                  {isDemo && <Badge variant="warning">Demo</Badge>}
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-text-secondary">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  {email}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
                  <Globe className="h-3 w-3 shrink-0" />
                  {timezone}
                </p>
              </div>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setEditing(true)}
                aria-label="Edit profile"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar avatar={emoji} name={name} email={email} size={68} />
                <div className="flex-1">
                  <Label className="mb-2 block">Avatar</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_CHOICES.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => setEmoji(emoji === choice ? "" : choice)}
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-md text-lg transition-all",
                          emoji === choice
                            ? "bg-accent-primary/20 ring-1 ring-accent-primary"
                            : "bg-surface-elevated/60 hover:bg-surface-elevated",
                        )}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="display-name" className="mb-2 block">
                  Display name
                </Label>
                <Input
                  id="display-name"
                  value={name}
                  maxLength={40}
                  placeholder="e.g. Abdullah"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="tz" className="mb-2 block">
                  Timezone
                </Label>
                <Input
                  id="tz"
                  value={tz}
                  placeholder="Asia/Karachi"
                  onChange={(e) => setTz(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={cancel} disabled={saving}>
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button className="flex-1" onClick={save} disabled={saving}>
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Save
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Goals summary */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4 text-accent-primary" />
            Your goals
          </CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/settings">
              <Settings className="h-4 w-4" />
              Edit
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-3">
          {[
            { icon: UtensilsCrossed, label: "Calories", value: goals.calorieTarget, unit: "kcal" },
            { icon: Flame, label: "Protein", value: goals.proteinTarget, unit: "g" },
            { icon: Dumbbell, label: "Gym/week", value: goals.gymDaysPerWeek, unit: "days" },
          ].map((g) => (
            <div
              key={g.label}
              className="rounded-md bg-surface-elevated/50 p-3 text-center"
            >
              <g.icon className="mx-auto h-4 w-4 text-text-secondary" />
              <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums">
                {g.value ?? "—"}
              </p>
              <p className="text-[10px] text-text-secondary">
                {g.label} {g.value != null ? g.unit : ""}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button asChild variant="ghost" className="w-full justify-start">
        <Link href="/settings">
          <Settings className="h-4 w-4" />
          Scoring weights, goals & encryption
        </Link>
      </Button>

      {/* Data ownership */}
      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            You own everything. Export a full copy anytime, or permanently
            erase your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild variant="secondary" className="w-full">
            <a href="/api/export" download>
              <Download className="h-4 w-4" />
              Export all data (JSON)
            </a>
          </Button>
          <DeleteAccountDialog email={email} />
        </CardContent>
      </Card>

      <Button variant="outline" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
}
