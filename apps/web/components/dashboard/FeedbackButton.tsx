"use client";

import { Loader2, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (message.trim().length < 2) {
      toast.error("Write a sentence or two");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim(), page: "/dashboard" }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.error ?? "Couldn't send");
      setMessage("");
      setOpen(false);
      toast.success("Sent. Thank you.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't send");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <MessageCircle className="h-4 w-4" />
        Feedback
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div
            role="dialog"
            aria-labelledby="feedback-title"
            className="w-full max-w-md rounded-3xl bg-surface p-5 shadow-card"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 id="feedback-title" className="font-display text-lg font-semibold">
                  A note for the builder
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Short is perfect. It is saved for the admin panel.
                </p>
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-elevated"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What should be better?"
              rows={5}
              maxLength={2000}
            />
            <Button className="mt-3 w-full" onClick={send} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Send
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
