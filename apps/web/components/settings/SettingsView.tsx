"use client";

/** Settings — scoring weights, goals, encryption key management
 *  (docs/UI_DESIGN_SYSTEM.md pages table, docs/ROADMAP.md MVP scope). */
import type { UserSettings } from "@lifeos/shared-types";
import { KeyRound, Loader2, LockKeyhole, Save, Unlock } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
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
import { Slider } from "@/components/ui/slider";
import {
  deriveKey,
  exportRawKeyB64,
  formatRecoveryKey,
  importRecoveryKey,
} from "@/lib/encryption/client";
import { useKeyStore } from "@/lib/encryption/key-store";
import type { DiarySection } from "@lifeos/shared-types";
import { resolveDiarySections } from "@/lib/diary";
import { AboutYouCard } from "./AboutYouCard";
import { AppearanceCard } from "./AppearanceCard";
import { PasskeyCard } from "./PasskeyCard";
import { ReminderCard } from "./ReminderCard";
import { LearningTopicsCard } from "./LearningTopicsCard";
import { SectionPicker } from "./SectionPicker";

const WEIGHT_FIELDS = [
  ["nutritionWeight", "Nutrition"],
  ["prayerWeight", "Prayers"],
  ["gymWeight", "Gym"],
  ["productivityWeight", "Productivity"],
  ["moodWeight", "Mood"],
] as const;

export function SettingsView({
  initialSettings,
  encryptionSalt,
  aiProvider,
  aiEnabled,
}: {
  initialSettings: UserSettings;
  encryptionSalt: string;
  aiProvider: string;
  aiEnabled: boolean;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [sections, setSections] = useState<DiarySection[]>(() =>
    resolveDiarySections(initialSettings.diarySections),
  );
  const [showCarbs, setShowCarbs] = useState(initialSettings.carbsTarget != null);
  const [showFats, setShowFats] = useState(initialSettings.fatsTarget != null);
  const [showWater, setShowWater] = useState(initialSettings.waterTargetMl != null);
  const [savingWeights, setSavingWeights] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [savingSections, setSavingSections] = useState(false);

  const { status: keyStatus, setKey, lock } = useKeyStore();
  const [passphrase, setPassphrase] = useState("");
  const [deriving, setDeriving] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState<string | null>(null);
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState("");

  const weightSum = useMemo(
    () =>
      WEIGHT_FIELDS.reduce((sum, [field]) => sum + (settings[field] ?? 0), 0),
    [settings],
  );
  const weightsValid = Math.abs(weightSum - 1) < 0.01;

  async function saveWeights() {
    setSavingWeights(true);
    try {
      const response = await fetch("/api/settings/scoring-weights", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nutritionWeight: settings.nutritionWeight,
          prayerWeight: settings.prayerWeight,
          gymWeight: settings.gymWeight,
          productivityWeight: settings.productivityWeight,
          moodWeight: settings.moodWeight,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success("Scoring weights updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSavingWeights(false);
    }
  }

  async function saveGoals() {
    setSavingGoals(true);
    try {
      const response = await fetch("/api/settings/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          calorieTarget: settings.calorieTarget,
          proteinTarget: settings.proteinTarget,
          carbsTarget: showCarbs ? settings.carbsTarget ?? null : null,
          fatsTarget: showFats ? settings.fatsTarget ?? null : null,
          waterTargetMl: showWater ? settings.waterTargetMl ?? null : null,
          gymDaysPerWeek: settings.gymDaysPerWeek,
          weightGoalKg: settings.weightGoalKg,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success("Goals updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSavingGoals(false);
    }
  }

  async function unlock() {
    if (passphrase.length < 8) {
      toast.error("Passphrase must be at least 8 characters");
      return;
    }
    setDeriving(true);
    try {
      const key = await deriveKey(passphrase, encryptionSalt);
      await setKey(key);
      setRecoveryKey(formatRecoveryKey(await exportRawKeyB64(key)));
      setPassphrase("");
      toast.success("Encryption unlocked for this session");
    } catch {
      toast.error("Key derivation failed");
    } finally {
      setDeriving(false);
    }
  }

  async function unlockWithRecovery() {
    setDeriving(true);
    try {
      const key = await importRecoveryKey(recoveryInput);
      await setKey(key);
      setRecoveryInput("");
      setUseRecovery(false);
      toast.success("Notes unlocked with your recovery key");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Invalid recovery key",
      );
    } finally {
      setDeriving(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Settings
      </h1>

      <LearningTopicsCard
        initialTopics={initialSettings.learningTopics ?? null}
        initialGoal={initialSettings.mainGoal ?? null}
      />
      <AboutYouCard />
      <AppearanceCard />
      <PasskeyCard />
      <ReminderCard />

      <Card>
        <CardHeader>
          <CardTitle>Diary sections</CardTitle>
          <CardDescription>
            Choose what shows on the daily entry. Hidden sections keep any
            data you already logged.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <SectionPicker value={sections} onChange={setSections} />
          <Button
            onClick={async () => {
              if (sections.length === 0) {
                toast.error("Keep at least one section");
                return;
              }
              setSavingSections(true);
              try {
                const response = await fetch("/api/settings/goals", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ diarySections: sections }),
                });
                if (!response.ok) throw new Error((await response.json()).error);
                toast.success("Diary updated");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Save failed");
              } finally {
                setSavingSections(false);
              }
            }}
            disabled={savingSections}
          >
            {savingSections ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save sections
          </Button>
        </CardContent>
      </Card>

      {/* Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Goals</CardTitle>
          <CardDescription>Targets the scoring engine measures against.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="calorie-target" className="mb-2 block">
                Calories <span className="text-xs opacity-60">kcal/day</span>
              </Label>
              <Input
                id="calorie-target"
                type="number"
                inputMode="numeric"
                value={settings.calorieTarget ?? ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    calorieTarget: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="protein-target" className="mb-2 block">
                Protein <span className="text-xs opacity-60">g/day</span>
              </Label>
              <Input
                id="protein-target"
                type="number"
                inputMode="numeric"
                value={settings.proteinTarget ?? ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    proteinTarget: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              />
            </div>
          </div>
          {(showCarbs || showFats || showWater) && (
            <div className="grid grid-cols-2 gap-3">
              {showCarbs && (
                <div>
                  <Label htmlFor="carbs-target" className="mb-2 block">
                    Carbs <span className="text-xs opacity-60">g/day</span>
                  </Label>
                  <Input
                    id="carbs-target"
                    type="number"
                    inputMode="numeric"
                    value={settings.carbsTarget ?? ""}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        carbsTarget: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                  />
                </div>
              )}
              {showFats && (
                <div>
                  <Label htmlFor="fats-target" className="mb-2 block">
                    Fat <span className="text-xs opacity-60">g/day</span>
                  </Label>
                  <Input
                    id="fats-target"
                    type="number"
                    inputMode="numeric"
                    value={settings.fatsTarget ?? ""}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        fatsTarget: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                  />
                </div>
              )}
              {showWater && (
                <div>
                  <Label htmlFor="water-target" className="mb-2 block">
                    Water <span className="text-xs opacity-60">ml/day</span>
                  </Label>
                  <Input
                    id="water-target"
                    type="number"
                    inputMode="numeric"
                    value={settings.waterTargetMl ?? ""}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        waterTargetMl: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                  />
                </div>
              )}
            </div>
          )}
          {(!showCarbs || !showFats || !showWater) && (
            <div className="flex flex-wrap gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18B566]/15 text-[#0d6b40] dark:text-[#8ee0b0]">
                +
              </span>
              {!showCarbs && (
                <Button type="button" size="sm" variant="secondary" onClick={() => setShowCarbs(true)}>
                  Carbs
                </Button>
              )}
              {!showFats && (
                <Button type="button" size="sm" variant="secondary" onClick={() => setShowFats(true)}>
                  Fat
                </Button>
              )}
              {!showWater && (
                <Button type="button" size="sm" variant="secondary" onClick={() => setShowWater(true)}>
                  Water
                </Button>
              )}
            </div>
          )}
          <div>
            <Label htmlFor="gym-days" className="mb-2 block">
              Gym days per week
            </Label>
            <Input
              id="gym-days"
              type="number"
              inputMode="numeric"
              min={0}
              max={7}
              className="w-24"
              value={settings.gymDaysPerWeek ?? ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  gymDaysPerWeek: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </div>
          <div>
            <Label htmlFor="weight-goal" className="mb-2 block">
              Weight goal <span className="text-xs opacity-60">kg</span>
            </Label>
            <Input
              id="weight-goal"
              type="number"
              inputMode="decimal"
              min={20}
              max={500}
              step="0.1"
              className="w-28"
              value={settings.weightGoalKg ?? ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  weightGoalKg: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </div>
          <Button onClick={saveGoals} disabled={savingGoals} className="w-full">
            {savingGoals ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save goals
          </Button>
        </CardContent>
      </Card>

      {/* Scoring weights */}
      <Card>
        <CardHeader>
          <CardTitle>Scoring weights</CardTitle>
          <CardDescription>
            How much each category counts toward your daily score. Must total 100%.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {WEIGHT_FIELDS.map(([field, label]) => (
            <div key={field}>
              <div className="mb-1 flex items-center justify-between">
                <Label>{label}</Label>
                <span className="font-mono text-sm tabular-nums text-text-secondary">
                  {Math.round((settings[field] ?? 0) * 100)}%
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={5}
                value={[Math.round((settings[field] ?? 0) * 100)]}
                onValueChange={([value]) =>
                  setSettings((s) => ({ ...s, [field]: value / 100 }))
                }
                aria-label={`${label} weight`}
              />
            </div>
          ))}
          <p
            className={
              weightsValid
                ? "text-sm text-accent-success"
                : "text-sm text-accent-danger"
            }
          >
            Total: {Math.round(weightSum * 100)}%
            {!weightsValid && " — adjust to total 100%"}
          </p>
          <Button
            onClick={saveWeights}
            disabled={!weightsValid || savingWeights}
            className="w-full"
          >
            {savingWeights ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save weights
          </Button>
        </CardContent>
      </Card>

      {/* Encryption */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-accent-primary" />
            Notes encryption
          </CardTitle>
          <CardDescription>
            This is <strong>not</strong> your login — you sign in with your
            passkey. This passphrase only encrypts your private daily notes on
            this device (Argon2id → AES-256-GCM); the key never leaves your
            device, so enter it here once per session to read or write notes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {keyStatus === "unlocked" ? (
            <>
              <p className="flex items-center gap-2 text-sm text-accent-success">
                <Unlock className="h-4 w-4" /> Notes unlocked for this session
              </p>
              {recoveryKey && (
                <div className="rounded-md border border-accent-warning/40 bg-accent-warning/10 p-3">
                  <p className="text-xs font-semibold text-accent-warning">
                    Recovery key — save it somewhere safe. If you ever forget
                    your passphrase, this key is the only way back into your
                    notes.
                  </p>
                  <p className="mt-1 break-all font-mono text-xs">{recoveryKey}</p>
                </div>
              )}
              <Button variant="secondary" onClick={() => { lock(); setRecoveryKey(null); }} className="w-full">
                <LockKeyhole className="h-4 w-4" />
                Lock now
              </Button>
            </>
          ) : useRecovery ? (
            <>
              <Label htmlFor="recovery" className="block">
                Recovery key
              </Label>
              <Input
                id="recovery"
                placeholder="XXXX-XXXX-XXXX-…"
                value={recoveryInput}
                onChange={(e) => setRecoveryInput(e.target.value)}
                autoComplete="off"
                className="font-mono"
              />
              <Button onClick={unlockWithRecovery} disabled={deriving} className="w-full">
                {deriving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                Unlock with recovery key
              </Button>
              <button
                type="button"
                onClick={() => setUseRecovery(false)}
                className="text-xs text-accent-primary hover:underline"
              >
                ← Use passphrase instead
              </button>
            </>
          ) : (
            <>
              <Label htmlFor="passphrase" className="block">
                Passphrase
              </Label>
              <Input
                id="passphrase"
                type="password"
                placeholder="At least 8 characters"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                autoComplete="current-password"
              />
              <Button onClick={unlock} disabled={deriving} className="w-full">
                {deriving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                {deriving ? "Deriving key…" : "Unlock notes"}
              </Button>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">
                  First time? This passphrase becomes your encryption key.
                </span>
                <button
                  type="button"
                  onClick={() => setUseRecovery(true)}
                  className="shrink-0 text-accent-primary hover:underline"
                >
                  Forgot it?
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* AI provider (docs/PRD.md privacy controls: local vs cloud) */}
      <Card>
        <CardHeader>
          <CardTitle>AI provider</CardTitle>
          <CardDescription>
            Insights and reviews, when they&apos;re turned on for this Sahar.
            Your notes still never leave this device unencrypted.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <span className="text-sm capitalize">{aiProvider === "ollama" ? "On this device" : "Sahar"}</span>
          <span
            className={
              aiEnabled
                ? "rounded-full bg-accent-success/15 px-3 py-1 text-xs font-medium text-accent-success"
                : "rounded-full bg-accent-warning/15 px-3 py-1 text-xs font-medium text-accent-warning"
            }
          >
            {aiEnabled ? "Available" : "Not available right now"}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
