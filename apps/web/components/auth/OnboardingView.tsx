"use client";

/** First-run setup. Passkeys are added onto the account that already
 *  exists — this flow never creates a second user or touches past entries. */
import type { DiarySection } from "@lifeos/shared-types";
import { DIARY_SECTIONS } from "@lifeos/shared-types";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Fingerprint, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { SectionPicker } from "@/components/settings/SectionPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addBackupPasskey } from "@/lib/auth/passkey-client";
import {
  deriveKey,
  exportRawKeyB64,
  formatRecoveryKey,
} from "@/lib/encryption/client";
import { useKeyStore } from "@/lib/encryption/key-store";

const STEPS = ["Name", "Security", "Targets", "Diary", "Recovery"] as const;

export function OnboardingView({ encryptionSalt }: { encryptionSalt: string }) {
  const router = useRouter();
  const setKey = useKeyStore((s) => s.setKey);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [calorieTarget, setCalorieTarget] = useState(2500);
  const [proteinTarget, setProteinTarget] = useState(120);
  const [gymDaysPerWeek, setGymDaysPerWeek] = useState(5);
  const [showCarbs, setShowCarbs] = useState(false);
  const [showFats, setShowFats] = useState(false);
  const [showWater, setShowWater] = useState(false);
  const [carbsTarget, setCarbsTarget] = useState<number | "">("");
  const [fatsTarget, setFatsTarget] = useState<number | "">("");
  const [waterTarget, setWaterTarget] = useState<number | "">("");
  const [adding, setAdding] = useState<"carbs" | "fats" | "water" | null>(null);
  const [sections, setSections] = useState<DiarySection[]>([...DIARY_SECTIONS]);
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [passkeyAdded, setPasskeyAdded] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState("");

  const called = name.trim() || "there";

  async function saveName() {
    if (!name.trim()) {
      setStep(1);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name.trim() }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setStep(1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save your name");
    } finally {
      setBusy(false);
    }
  }

  async function addPasskey() {
    setPasskeyBusy(true);
    try {
      await addBackupPasskey();
      setPasskeyAdded(true);
      toast.success("Backup passkey added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Passkey wasn't added");
    } finally {
      setPasskeyBusy(false);
    }
  }

  async function secureAndContinue() {
    if (passphrase.length < 8) return toast.error("Use at least 8 characters");
    if (passphrase !== confirm) return toast.error("Passphrases don't match");
    setBusy(true);
    try {
      const key = await deriveKey(passphrase, encryptionSalt);
      await setKey(key);
      setRecoveryKey(formatRecoveryKey(await exportRawKeyB64(key)));
      setStep(2);
    } catch {
      toast.error("Key derivation failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveDiary() {
    if (sections.length === 0) {
      toast.error("Keep at least one section");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/settings/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          calorieTarget,
          proteinTarget,
          gymDaysPerWeek,
          carbsTarget: showCarbs && carbsTarget !== "" ? Number(carbsTarget) : null,
          fatsTarget: showFats && fatsTarget !== "" ? Number(fatsTarget) : null,
          waterTargetMl: showWater && waterTarget !== "" ? Number(waterTarget) : null,
          diarySections: sections,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setStep(4);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-8">
      <div className="flex items-center justify-between">
        <Logo size={32} />
        <ThemeToggle />
      </div>
      <div className="mt-8 flex gap-1.5" aria-hidden>
        {STEPS.map((label, index) => (
          <span
            key={label}
            className={`h-1 flex-1 rounded-full ${index <= step ? "bg-[#18B566]" : "bg-black/10 dark:bg-white/15"}`}
          />
        ))}
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
        {STEPS[step]} · {step + 1} of {STEPS.length}
      </p>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.21, 1.02, 0.73, 1] }}
        className="mt-6 flex flex-1 flex-col"
      >
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                What should Safar call you?
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Just a name for the greeting. You can change it later.
              </p>
            </div>
            <div>
              <Label htmlFor="ob-name" className="mb-2 block">
                Your name
              </Label>
              <Input
                id="ob-name"
                autoFocus
                value={name}
                maxLength={40}
                placeholder="Abdullah"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <Button className="mt-auto w-full" onClick={saveName} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Continue
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                {called === "there" ? "Secure the account" : `${called}, let's lock this down`}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Your passkey already signs you in. This passphrase encrypts
                notes on this device — Safar cannot reset it, and adding a
                passkey never touches your entries.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={addPasskey}
              disabled={passkeyBusy || passkeyAdded}
            >
              {passkeyBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Fingerprint className="h-4 w-4" />
              )}
              {passkeyAdded ? "Backup passkey saved" : "Add a backup passkey"}
            </Button>
            <div>
              <Label htmlFor="ob-pass" className="mb-2 block">
                Encryption passphrase
              </Label>
              <Input
                id="ob-pass"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ob-confirm" className="mb-2 block">
                Confirm passphrase
              </Label>
              <Input
                id="ob-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={secureAndContinue} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {busy ? "Deriving key…" : "Continue"}
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                Targets worth keeping
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Calories and protein are enough to start. Add carbs, fat, or
                water only if you want them on the diary.
              </p>
            </div>
            <NumberField id="ob-calories" label="Daily calories" unit="kcal" value={calorieTarget} onChange={setCalorieTarget} />
            <NumberField id="ob-protein" label="Daily protein" unit="g" value={proteinTarget} onChange={setProteinTarget} />
            {showCarbs && (
              <NumberField id="ob-carbs" label="Daily carbs" unit="g" value={carbsTarget} onChange={setCarbsTarget} />
            )}
            {showFats && (
              <NumberField id="ob-fats" label="Daily fat" unit="g" value={fatsTarget} onChange={setFatsTarget} />
            )}
            {showWater && (
              <NumberField id="ob-water" label="Daily water" unit="ml" value={waterTarget} onChange={setWaterTarget} />
            )}
            {(!showCarbs || !showFats || !showWater) && (
              <div className="space-y-2">
                <button
                  type="button"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#18B566]/50 text-sm font-medium text-[#0d6b40] dark:text-[#8ee0b0]"
                  onClick={() => setAdding(adding ? null : "carbs")}
                >
                  <Plus className="h-4 w-4" />
                  Add another target
                </button>
                {adding && (
                  <div className="flex flex-wrap gap-2">
                    {!showCarbs && (
                      <Choice onClick={() => { setShowCarbs(true); setAdding(null); }}>Carbs</Choice>
                    )}
                    {!showFats && (
                      <Choice onClick={() => { setShowFats(true); setAdding(null); }}>Fat</Choice>
                    )}
                    {!showWater && (
                      <Choice onClick={() => { setShowWater(true); setAdding(null); }}>Water</Choice>
                    )}
                  </div>
                )}
              </div>
            )}
            <NumberField id="ob-gym" label="Gym days per week" value={gymDaysPerWeek} onChange={setGymDaysPerWeek} />
            <Button className="w-full" onClick={() => setStep(3)}>
              <ArrowRight className="h-4 w-4" />
              Continue
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                {called === "there" ? "What belongs in the diary?" : `${called}, what belongs in the diary?`}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Only the sections you keep will show on the daily entry. You
                can add or remove them later in Settings. Prayers and gym stay
                available so nothing you already use disappears.
              </p>
            </div>
            <SectionPicker value={sections} onChange={setSections} />
            <Button className="w-full" onClick={saveDiary} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Save my diary
            </Button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                Save your recovery key
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Shown once. If the passphrase is forgotten, this is the only
                way back to your encrypted notes.
              </p>
            </div>
            <button
              type="button"
              className="w-full rounded-2xl bg-[#18B566]/10 px-4 py-4 text-left font-mono text-sm leading-relaxed text-[#0d6b40] dark:text-[#8ee0b0]"
              onClick={() => {
                void navigator.clipboard.writeText(recoveryKey);
                toast.success("Recovery key copied");
              }}
            >
              {recoveryKey}
              <span className="mt-2 flex items-center gap-1 text-xs font-sans font-medium">
                <Copy className="h-3 w-3" /> Tap to copy
              </span>
            </button>
            <Button className="w-full" onClick={() => router.push("/dashboard")}>
              <Check className="h-4 w-4" />
              I saved it — open Safar
            </Button>
          </div>
        )}
      </motion.div>
    </main>
  );
}

function Choice({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm"
    >
      {children}
    </button>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
}: {
  id: string;
  label: string;
  unit?: string;
  value: number | "";
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block">
        {label}
        {unit ? <span className="text-xs text-text-secondary"> {unit}</span> : null}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      />
    </div>
  );
}
