"use client";

import type { VisibleAnnouncement } from "@/lib/db/repository";
import { Megaphone, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AnnouncementBanner({
  items,
}: {
  items: VisibleAnnouncement[];
}) {
  const router = useRouter();
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = items.filter((item) => !hidden.includes(item.id));
  if (visible.length === 0) return null;
  const current = visible[0];

  async function dismiss() {
    setHidden((prev) => [...prev, current.id]);
    await fetch(`/api/announcements/${current.id}/dismiss`, { method: "POST" });
    router.refresh();
  }

  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#18B566]/25 bg-[#18B566]/10 px-4 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#18B566] text-[#06281a]">
        <Megaphone className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold tracking-tight">{current.title}</p>
        <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
          {current.body}
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-white/70"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
