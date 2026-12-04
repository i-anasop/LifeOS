"use client";

/** Profile — identity (avatar, name), goals summary, data export/delete,
 *  sign out (docs/UI_DESIGN_SYSTEM.md Profile page). */
import {
  Check,
  Download,
  Droplets,
  Dumbbell,
  Flame,
  Globe,
  History,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Settings,
  Target,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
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
import { Avatar } from "./Avatar";
import { DeleteAccountDialog } from "./DeleteAccountDialog";
import { ImportCard } from "./ImportCard";

/** Read an image file and crop/resize it to a small square JPEG data URL. */
function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That image couldn't be loaded"));
      img.onload = () => {
        const SIZE = 256;
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Image processing unavailable"));
          return;
        }
        // cover-crop centered
        const scale = Math.max(SIZE / img.width, SIZE / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileView({
  email,
  timezone,
  displayName,
  avatar,
  isDemo,
  isAdmin = false,
  goals,
}: {
  email: string;
  timezone: string;
  displayName: string | null;
  avatar: string | null;
  isDemo: boolean;
  isAdmin?: boolean;
  goals: {
    calorieTarget: number | null;
    proteinTarget: number | null;
    gymDaysPerWeek: number | null;
    carbsTarget?: number | null;
    fatsTarget?: number | null;
    waterTargetMl?: number | null;
  };
}) {
  const router = useRouter();
  const lock = useKeyStore((s) => s.lock);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(displayName ?? "");
  const [photo, setPhoto] = useState(avatar ?? "");
  const [tz, setTz] = useState(timezone);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const shownName = displayName?.trim() || email.split("@")[0];

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image is too large (max 8MB)");
      return;
    }
    setProcessing(true);
    try {
      setPhoto(await fileToAvatar(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't load image");
    } finally {
      setProcessing(false);
    }
  }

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
          avatar: photo || null,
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
    setPhoto(avatar ?? "");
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
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative rounded-full"
                  aria-label="Upload profile photo"
                >
                  <Avatar avatar={photo} name={name} email={email} size={72} />
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    {processing ? (
                      <Loader2 className="h-5 w-5 animate-spin text-white" />
                    ) : (
                      <ImagePlus className="h-5 w-5 text-white" />
                    )}
                  </span>
                </button>
                <div className="flex-1">
                  <Label className="mb-2 block">Profile photo</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processing}
                    >
                      {processing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ImagePlus className="h-4 w-4" />
                      )}
                      {photo ? "Change" : "Upload"}
                    </Button>
                    {photo && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPhoto("")}
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-text-secondary">
                    Square works best · stored privately on your account.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onPickFile}
                />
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
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { icon: UtensilsCrossed, label: "Calories", value: goals.calorieTarget, unit: "kcal" },
            { icon: Flame, label: "Protein", value: goals.proteinTarget, unit: "g" },
            { icon: Dumbbell, label: "Gym days / week", value: goals.gymDaysPerWeek, unit: "" },
            ...(goals.carbsTarget != null
              ? [{ icon: UtensilsCrossed, label: "Carbs", value: goals.carbsTarget, unit: "g" }]
              : []),
            ...(goals.fatsTarget != null
              ? [{ icon: Flame, label: "Fat", value: goals.fatsTarget, unit: "g" }]
              : []),
            ...(goals.waterTargetMl != null
              ? [{ icon: Droplets, label: "Water", value: goals.waterTargetMl, unit: "ml" }]
              : []),
          ].map((g) => (
            <div
              key={g.label}
              className="rounded-md bg-surface-elevated/50 p-3 text-center"
            >
              <g.icon className="mx-auto h-4 w-4 text-text-secondary" />
              <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums">
                {g.value ?? "—"}
              </p>
              <p className="whitespace-nowrap text-[11px] leading-tight text-text-secondary">
                {g.label}
                {g.unit && g.value != null ? ` ${g.unit}` : ""}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-2">
        <Button asChild variant="secondary" className="w-full justify-start">
          <Link href="/settings">
            <Settings className="h-4 w-4" />
            Settings, targets, and encryption
          </Link>
        </Button>
        <Button asChild variant="secondary" className="w-full justify-start">
          <Link href="/memory-timeline">
            <History className="h-4 w-4" />
            Memory timeline
          </Link>
        </Button>
        {isAdmin && (
          <Button asChild variant="secondary" className="w-full justify-start">
            <Link href="/admin">
              <LayoutDashboard className="h-4 w-4" />
              Studio
            </Link>
          </Button>
        )}
      </div>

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
          <ImportCard onImported={() => router.refresh()} />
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
