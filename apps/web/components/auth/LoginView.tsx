"use client";

/** Passwordless sign-in — passkeys (WebAuthn) per docs/ARCHITECTURE.md,
 *  plus instant demo access in mock-data mode. */
import {
  startAuthentication,
  startRegistration,
} from "@simplewebauthn/browser";
import { motion } from "framer-motion";
import { Fingerprint, Loader2, Sparkles, UserPlus } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { deriveKey } from "@/lib/encryption/client";
import { useKeyStore } from "@/lib/encryption/key-store";

type Busy = "login" | "register" | "demo" | null;

export function LoginView({ demoAvailable }: { demoAvailable: boolean }) {
  const router = useRouter();
  const setKey = useKeyStore((s) => s.setKey);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<Busy>(null);

  async function post<T>(url: string, body?: unknown): Promise<T> {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Request failed");
    return data as T;
  }

  async function signIn() {
    if (!email) return toast.error("Enter your email first");
    setBusy("login");
    try {
      const options = await post<Parameters<typeof startAuthentication>[0]["optionsJSON"]>(
        "/api/auth/login/options",
        { email },
      );
      const assertion = await startAuthentication({ optionsJSON: options });
      await post("/api/auth/login/verify", { email, response: assertion });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign-in failed");
    } finally {
      setBusy(null);
    }
  }

  async function register() {
    if (!email) return toast.error("Enter your email first");
    setBusy("register");
    try {
      const options = await post<Parameters<typeof startRegistration>[0]["optionsJSON"]>(
        "/api/auth/register/options",
        { email },
      );
      const attestation = await startRegistration({ optionsJSON: options });
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Karachi";
      await post("/api/auth/register/verify", {
        email,
        timezone,
        response: attestation,
      });
      router.push("/onboarding");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setBusy(null);
    }
  }

  async function tryDemo() {
    setBusy("demo");
    try {
      const { user } = await post<{ user: { encryptionSalt: string } }>(
        "/api/auth/demo",
      );
      // Demo notes use a fixed passphrase so E2EE flows work out of the box
      await setKey(await deriveKey("demo", user.encryptionSalt));
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Demo unavailable");
      setBusy(null);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.21, 1.02, 0.73, 1] }}
        className="w-full max-w-sm space-y-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo size={52} />
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
              Welcome to Sahar
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              A passkey to enter. No password to lose.
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-card">
          <div>
            <Label htmlFor="email" className="mb-2 block">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email webauthn"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={signIn} disabled={busy !== null}>
            {busy === "login" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Fingerprint className="h-4 w-4" />
            )}
            Sign in with passkey
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={register}
            disabled={busy !== null}
          >
            {busy === "register" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Create account
          </Button>
        </div>

        {demoAvailable && (
          <>
            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-text-secondary">or</span>
              <Separator className="flex-1" />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={tryDemo}
              disabled={busy !== null}
            >
              {busy === "demo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Explore the demo
            </Button>
          </>
        )}
      </motion.div>
    </main>
  );
}
