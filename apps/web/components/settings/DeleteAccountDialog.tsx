"use client";

/**
 * Deliberate, multi-step account deletion (docs/PRD.md US-09 data ownership).
 * Erasing months of data must never be a single click — this walks the user
 * through: understand → export → acknowledge → confirm by typing their email.
 */
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Download,
  Loader2,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useKeyStore } from "@/lib/encryption/key-store";
import { cn } from "@/lib/utils/cn";

type Step = "warn" | "backup" | "confirm";

export function DeleteAccountDialog({ email }: { email: string }) {
  const router = useRouter();
  const lock = useKeyStore((s) => s.lock);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("warn");
  const [acknowledged, setAcknowledged] = useState(false);
  const [exported, setExported] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [deleting, setDeleting] = useState(false);

  function reset() {
    setStep("warn");
    setAcknowledged(false);
    setExported(false);
    setConfirmEmail("");
    setDeleting(false);
  }

  function close(next: boolean) {
    setOpen(next);
    if (!next) reset();
  }

  const emailMatches =
    confirmEmail.trim().toLowerCase() === email.trim().toLowerCase();

  async function deleteAccount() {
    if (!emailMatches) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      if (!response.ok) throw new Error("Deletion failed");
      lock();
      toast.success("Your account and all data have been permanently deleted.");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Deletion failed");
      setDeleting(false);
    }
  }

  const stepIndex = { warn: 0, backup: 1, confirm: 2 }[step];

  return (
    <>
      <div className="rounded-md border border-accent-danger/30 bg-accent-danger/5 p-4">
        <p className="text-sm font-medium text-accent-danger">Delete account</p>
        <p className="mt-1 text-xs text-text-secondary">
          Permanently erases your account, every entry, and all AI memory. We
          walk you through a few quick confirmations first — this can&apos;t be
          undone.
        </p>
        <Button
          variant="destructive"
          className="mt-3"
          onClick={() => setOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Delete account…
        </Button>
      </div>

      <Sheet open={open} onOpenChange={close}>
        <SheetContent side="bottom">
          <div className="mx-auto w-full max-w-md pb-4">
            {/* progress dots */}
            <div className="mb-4 flex items-center justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === stepIndex
                      ? "w-6 bg-accent-danger"
                      : i < stepIndex
                        ? "w-1.5 bg-accent-danger/60"
                        : "w-1.5 bg-border",
                  )}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step === "warn" && (
                <motion.div
                  key="warn"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <SheetHeader>
                    <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent-danger/15">
                      <AlertTriangle className="h-6 w-6 text-accent-danger" />
                    </div>
                    <SheetTitle className="text-center">
                      This deletes everything
                    </SheetTitle>
                    <SheetDescription className="text-center">
                      You&apos;re about to permanently erase your LifeOS account.
                    </SheetDescription>
                  </SheetHeader>

                  <ul className="mt-4 space-y-2 rounded-md bg-surface-elevated/60 p-4 text-sm">
                    {[
                      "Every daily entry — nutrition, prayers, gym, mood, productivity",
                      "All AI insights, weekly & monthly reviews, and long-term memory",
                      "Your goals, scoring weights, streaks, and encrypted notes",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <Trash2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-danger" />
                        <span className="text-text-secondary">{line}</span>
                      </li>
                    ))}
                  </ul>

                  <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-border p-3">
                    <input
                      type="checkbox"
                      checked={acknowledged}
                      onChange={(e) => setAcknowledged(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[hsl(var(--accent-danger))]"
                    />
                    <span className="text-sm">
                      I understand this is permanent and cannot be undone.
                    </span>
                  </label>

                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => close(false)}
                    >
                      Keep my account
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={!acknowledged}
                      onClick={() => setStep("backup")}
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === "backup" && (
                <motion.div
                  key="backup"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <SheetHeader>
                    <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent-primary/15">
                      <Download className="h-6 w-6 text-accent-primary" />
                    </div>
                    <SheetTitle className="text-center">
                      Take your data with you?
                    </SheetTitle>
                    <SheetDescription className="text-center">
                      Once deleted, it&apos;s gone for good. Export a full copy
                      first — it only takes a second.
                    </SheetDescription>
                  </SheetHeader>

                  <a
                    href="/api/export"
                    download
                    onClick={() => setExported(true)}
                    className="mt-4 flex items-center justify-center gap-2 rounded-md border border-accent-primary/40 bg-accent-primary/10 p-3 text-sm font-medium text-accent-primary transition-colors hover:bg-accent-primary/15"
                  >
                    {exported ? (
                      <>
                        <Check className="h-4 w-4" />
                        Exported — download again
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Export all data (JSON)
                      </>
                    )}
                  </a>

                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => setStep("warn")}
                    >
                      Back
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => setStep("confirm")}
                    >
                      {exported ? "Continue" : "Skip & continue"}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === "confirm" && (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <SheetHeader>
                    <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent-danger/15">
                      <Trash2 className="h-6 w-6 text-accent-danger" />
                    </div>
                    <SheetTitle className="text-center">Final confirmation</SheetTitle>
                    <SheetDescription className="text-center">
                      Type your email address to confirm deletion.
                    </SheetDescription>
                  </SheetHeader>

                  <div className="mt-4">
                    <Label htmlFor="confirm-email" className="mb-2 block">
                      Your email
                    </Label>
                    <Input
                      id="confirm-email"
                      type="email"
                      autoComplete="off"
                      placeholder={email}
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      className={cn(
                        confirmEmail.length > 0 &&
                          !emailMatches &&
                          "border-accent-danger/60",
                      )}
                    />
                    {confirmEmail.length > 0 && !emailMatches && (
                      <p className="mt-1.5 text-xs text-accent-danger">
                        That doesn&apos;t match your account email.
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => setStep("backup")}
                      disabled={deleting}
                    >
                      Back
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={!emailMatches || deleting}
                      onClick={deleteAccount}
                    >
                      {deleting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Deleting…
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-4 w-4" />
                          Permanently delete
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
