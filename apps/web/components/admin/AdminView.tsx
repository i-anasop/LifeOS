"use client";

import type { AdminUserRecord, AnnouncementRecord, FeedbackRecord } from "@/lib/db/repository";
import { placeLabel } from "@/lib/geo";
import { format, formatDistanceToNow } from "date-fns";
import { Loader2, Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function tenure(createdAt: string): string {
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000),
  );
  if (days < 1) return "Joined today";
  if (days === 1) return "1 day";
  if (days < 60) return `${days} days`;
  const months = Math.round(days / 30);
  if (months < 24) return `${months} months`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? "" : "s"}`;
}

export function AdminView({
  users,
  feedback,
  announcements,
}: {
  users: AdminUserRecord[];
  feedback: FeedbackRecord[];
  announcements: AnnouncementRecord[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [everyone, setEveryone] = useState(true);
  const [busy, setBusy] = useState(false);

  const registered = users.filter((user) => user.hasPasskey).length;
  const sorted = useMemo(
    () => [...users].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [users],
  );

  async function publish() {
    if (!title.trim() || !body.trim()) {
      toast.error("Title and message are both needed");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          audienceUserIds: everyone ? [] : selected,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error ?? "Couldn't publish");
      setTitle("");
      setBody("");
      setSelected([]);
      setEveryone(true);
      toast.success("Announcement is live");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't publish");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0d6b40] dark:text-[#8ee0b0]">
          Owner
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-[-0.04em]">
          Sahar studio
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
          People, feedback, and notes you want them to see. Location is estimated
          from the sign-in IP. Nobody is asked for permission.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total users" value={String(users.length)} />
        <Stat label="Registered" value={String(registered)} hint="With a passkey" />
        <Stat label="Feedback" value={String(feedback.length)} />
        <Stat label="Announcements" value={String(announcements.length)} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">People</h2>
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-text-secondary">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Registered</th>
                <th className="px-4 py-3 font-medium">Last sign-in</th>
                <th className="px-4 py-3 font-medium">Using Sahar</th>
                <th className="px-4 py-3 font-medium">Place</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((user) => (
                <tr key={user.id} className="border-t border-border/80">
                  <td className="px-4 py-3">
                    <p className="font-medium">{user.displayName || user.email.split("@")[0]}</p>
                    <p className="text-xs text-text-secondary">{user.email}</p>
                    <p className="text-xs text-text-secondary">
                      {user.hasPasskey ? "Passkey on file" : "No passkey yet"} · {user.daysLogged} days logged
                    </p>
                  </td>
                  <td className="px-4 py-3">{format(new Date(user.createdAt), "d MMM yyyy")}</td>
                  <td className="px-4 py-3">
                    {user.lastLoginAt
                      ? formatDistanceToNow(new Date(user.lastLoginAt), { addSuffix: true })
                      : "No sign-in recorded yet"}
                  </td>
                  <td className="px-4 py-3">{tenure(user.createdAt)}</td>
                  <td className="px-4 py-3">{placeLabel(user.city, user.country)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 md:hidden">
          {sorted.map((user) => (
            <article key={user.id} className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-medium">{user.displayName || user.email.split("@")[0]}</p>
              <p className="text-xs text-text-secondary">{user.email}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-text-secondary">Registered</dt>
                  <dd>{format(new Date(user.createdAt), "d MMM yyyy")}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">Last sign-in</dt>
                  <dd>
                    {user.lastLoginAt
                      ? formatDistanceToNow(new Date(user.lastLoginAt), { addSuffix: true })
                      : "Not yet"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">Using Sahar</dt>
                  <dd>{tenure(user.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-secondary">Place</dt>
                  <dd>{placeLabel(user.city, user.country)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <Megaphone className="h-4 w-4 text-[#18B566]" />
          Announcement
        </h2>
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            maxLength={120}
          />
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What should they see?"
            rows={4}
            maxLength={4000}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={everyone}
              onChange={(e) => setEveryone(e.target.checked)}
            />
            Everyone
          </label>
          {!everyone && (
            <div className="max-h-40 space-y-1 overflow-auto rounded-xl bg-surface-elevated p-2">
              {sorted.map((user) => (
                <label key={user.id} className="flex items-center gap-2 px-1 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(user.id)}
                    onChange={(e) =>
                      setSelected((current) =>
                        e.target.checked
                          ? [...current, user.id]
                          : current.filter((id) => id !== user.id),
                      )
                    }
                  />
                  {user.displayName || user.email}
                </label>
              ))}
            </div>
          )}
          <Button onClick={publish} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Publish
          </Button>
        </div>
        {announcements.length > 0 && (
          <ul className="space-y-2">
            {announcements.map((item) => (
              <li key={item.id} className="rounded-2xl border border-border bg-surface px-4 py-3">
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-text-secondary">{item.body}</p>
                <p className="mt-2 text-xs text-text-secondary">
                  {item.audienceUserIds.length === 0
                    ? "Everyone"
                    : `${item.audienceUserIds.length} people`}{" "}
                  · {format(new Date(item.createdAt), "d MMM")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Feedback</h2>
        {feedback.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-text-secondary">
            Nothing sent yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {feedback.map((item) => (
              <li key={item.id} className="rounded-2xl border border-border bg-surface px-4 py-3">
                <p className="text-sm leading-relaxed">{item.message}</p>
                <p className="mt-2 text-xs text-text-secondary">
                  {item.displayName || item.email} · {format(new Date(item.createdAt), "d MMM yyyy")}
                  {item.page ? ` · ${item.page}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-secondary">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>}
    </div>
  );
}
