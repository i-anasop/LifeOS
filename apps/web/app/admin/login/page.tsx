"use client";

import { useState } from "react";

export default function AdminLoginPage() {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [rejected, setRejected] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setRejected(false);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      setKey("");
      if (!response.ok) {
        setRejected(true);
        return;
      }
      window.location.assign("/admin");
    } catch {
      setKey("");
      setRejected(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium" htmlFor="gate-key">
          Key
        </label>
        <input
          id="gate-key"
          name="key"
          type="password"
          autoComplete="off"
          value={key}
          onChange={(event) => setKey(event.target.value)}
          className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-[#18B566]"
        />
        <button
          type="submit"
          disabled={busy || key.length === 0}
          className="h-11 w-full rounded-full bg-[#101814] text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-[#101814]"
        >
          {busy ? "Checking…" : "Continue"}
        </button>
        {rejected ? <p className="text-sm text-text-secondary">Not accepted.</p> : null}
      </form>
    </main>
  );
}
