"use client";

/** "Ask LifeOS" — RAG-grounded chat over the user's own data
 *  (docs/AI_AGENTS.md Agent 5). Conversations are ephemeral by design. */
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageCircleQuestion, SendHorizonal, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "How was my prayer consistency this month?",
  "What's dragging my score down lately?",
  "Am I hitting my protein target on gym days?",
];

export function ChatPanel({ aiEnabled }: { aiEnabled: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const body = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: response.ok
            ? body.answer
            : body.error ?? "Something went wrong — try again.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Network error — try again." },
      ]);
    } finally {
      setBusy(false);
      requestAnimationFrame(() =>
        scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }),
      );
    }
  }

  return (
    <div className="glass-ai rounded-lg p-4">
      <div className="mb-3 flex items-center gap-2">
        <MessageCircleQuestion className="h-4 w-4 text-accent-primary" />
        <h2 className="font-display text-base font-semibold">Ask LifeOS</h2>
        <span className="ml-auto text-[10px] text-text-secondary">
          grounded in your data · never stored
        </span>
      </div>

      {messages.length === 0 ? (
        <div className="flex flex-wrap gap-2 pb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={!aiEnabled || busy}
              onClick={() => ask(s)}
              className="rounded-full border border-border bg-surface/70 px-3 py-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="mb-3 max-h-80 space-y-3 overflow-y-auto pr-1"
        >
          <AnimatePresence initial={false}>
            {messages.map((message, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-accent-primary/20 text-text-primary"
                      : "bg-surface/80 text-text-primary/90",
                  )}
                >
                  {message.role === "assistant" && (
                    <Sparkles className="mb-1 h-3 w-3 text-accent-primary" />
                  )}
                  {message.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {busy && (
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <Loader2 className="h-3 w-3 animate-spin" />
              Reading your history…
            </div>
          )}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
        className="flex gap-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            aiEnabled
              ? "Ask anything about your history…"
              : "Set GEMINI_API_KEY to enable chat"
          }
          disabled={!aiEnabled || busy}
          aria-label="Ask LifeOS"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!aiEnabled || busy || !input.trim()}
          aria-label="Send"
        >
          <SendHorizonal className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
