"use client";

import { Fingerprint, Loader2 } from "lucide-react";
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
import { addBackupPasskey } from "@/lib/auth/passkey-client";

/** Adds a passkey to the current account. Never replaces the user record. */
export function PasskeyCard() {
  const [busy, setBusy] = useState(false);

  async function add() {
    setBusy(true);
    try {
      await addBackupPasskey();
      toast.success("Passkey added to this account");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Passkey wasn't added");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Passkeys</CardTitle>
        <CardDescription>
          Sign-in stays on this account. A new passkey is only another key —
          your diary, notes, and settings are left alone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="secondary" onClick={add} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fingerprint className="h-4 w-4" />}
          Add a passkey
        </Button>
      </CardContent>
    </Card>
  );
}
