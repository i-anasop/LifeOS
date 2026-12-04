"use client";

import { startRegistration } from "@simplewebauthn/browser";

/** Add a backup passkey to the account that is already signed in. */
export async function addBackupPasskey(): Promise<void> {
  const optionsResponse = await fetch("/api/auth/passkey/options", {
    method: "POST",
  });
  const options = await optionsResponse.json();
  if (!optionsResponse.ok) {
    throw new Error(options.error ?? "Couldn't start passkey setup");
  }
  const attestation = await startRegistration({ optionsJSON: options });
  const verifyResponse = await fetch("/api/auth/passkey/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ response: attestation }),
  });
  const verify = await verifyResponse.json();
  if (!verifyResponse.ok) {
    throw new Error(verify.error ?? "Passkey wasn't saved");
  }
}
