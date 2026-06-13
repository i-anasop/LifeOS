"use client";

/** First-run setup — goals, then encryption passphrase with one-time
 *  recovery key (docs/ROADMAP.md risk: key loss). */
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Loader2, LockKeyhole, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import {
  deriveKey,
  exportRawKeyB64,
  formatRecoveryKey,
} from "@/lib/encryption/client";
import { useKeyStore } from "@/lib/encryption/key-store";

export function OnboardingView({ encryptionSalt }: { encryptionSalt: string }) {
  const router = useRouter();
  const setKey = useKeyStore((s) => s.setKey);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [calorieTarget, setCalorieTarget] = useState(2500);
  const [proteinTarget, setProteinTarget] = useState(120);
  const [gymDaysPerWeek, setGymDaysPerWeek] = useState(5);
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState("");

  async function saveGoals() {
    setBusy(true);
    try {
      const response = await fetch("/api/settings/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calorieTarget, proteinTarget, gymDaysPerWeek }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setStep(2);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function setupEncryption() {
    if (passphrase.length < 8)
      return toast.error("Use at least 8 characters");
    if (passphrase !== confirm) return toast.error("Passphrases don't match");
    setBusy(true);
    try {
      const key = await deriveKey(passphrase, encryptionSalt);
      await setKey(key);
      setRecoveryKey(formatRecoveryKey(await exportRawKeyB64(key)));
      setStep(3);
    } catch {
      toast.error("Key derivation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: [0.21, 1.02, 0.73, 1] }}
        className="w-full max-w-sm"
      >
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-accent-primary" />
                Your targets
              </CardTitle>
              <CardDescription>
                The scoring engine measures your days against these. You can
                change them anytime.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ob-calories" className="mb-2 block">
                  Daily calories <span className="text-xs opacity-60">kcal</span>
                </Label>
                <Input
                  id="ob-calories"
                  type="number"
                  inputMode="numeric"
                  value={calorieTarget}
                  onChange={(e) => setCalorieTarget(Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="ob-protein" className="mb-2 block">
                  Daily protein <span className="text-xs opacity-60">g</span>
                </Label>
                <Input
                  id="ob-protein"
                  type="number"
                  inputMode="numeric"
                  value={proteinTarget}
                  onChange={(e) => setProteinTarget(Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="ob-gym" className="mb-2 block">
                  Gym days per week
                </Label>
                <Input
                  id="ob-gym"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={7}
                  value={gymDaysPerWeek}
                  onChange={(e) => setGymDaysPerWeek(Number(e.target.value))}
                />
              </div>
              <Button className="w-full" onClick={saveGoals} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LockKeyhole className="h-4 w-4 text-accent-primary" />
                Encryption passphrase
              </CardTitle>
              <CardDescription>
                Your notes are encrypted on-device with a key derived from this
                passphrase. It never leaves your device — and we can&apos;t
                reset it.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ob-pass" className="mb-2 block">
                  Passphrase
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
              <Button className="w-full" onClick={setupEncryption} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                {busy ? "Deriving key…" : "Set passphrase"}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="h-4 w-4 text-accent-success" />
                Save your recovery key
              </CardTitle>
              <CardDescription>
                This is shown once. If you forget your passphrase, this key is
                the only way to recover your encrypted notes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-accent-warning/40 bg-accent-warning/10 p-3">
                <p className="break-all font-mono text-xs leading-relaxed">
                  {recoveryKey}
                </p>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={async () => {
                  await navigator.clipboard.writeText(recoveryKey);
                  toast.success("Copied to clipboard");
                }}
              >
                <Copy className="h-4 w-4" />
                Copy recovery key
              </Button>
              <Button
                className="w-full"
                onClick={() => {
                  router.push("/dashboard");
                  router.refresh();
                }}
              >
                I saved it — open LifeOS
              </Button>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </main>
  );
}
