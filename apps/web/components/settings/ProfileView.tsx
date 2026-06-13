"use client";

/** Profile — account info, data export/delete (US-09), logout. */
import {
  Download,
  Globe,
  Loader2,
  LogOut,
  Mail,
  Settings,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useKeyStore } from "@/lib/encryption/key-store";

export function ProfileView({
  email,
  timezone,
  isDemo,
}: {
  email: string;
  timezone: string;
  isDemo: boolean;
}) {
  const router = useRouter();
  const lock = useKeyStore((s) => s.lock);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    lock();
    router.push("/login");
    router.refresh();
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      if (!response.ok) throw new Error("Deletion failed");
      lock();
      toast.success("All data deleted");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Deletion failed");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Profile
      </h1>

      <Card>
        <CardContent className="space-y-3 pt-5">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-text-secondary" />
            <span className="text-sm">{email}</span>
            {isDemo && <Badge variant="warning">Demo</Badge>}
          </div>
          <Separator />
          <div className="flex items-center gap-3">
            <Globe className="h-4 w-4 text-text-secondary" />
            <span className="text-sm">{timezone}</span>
          </div>
          <Separator />
          <Button asChild variant="ghost" className="w-full justify-start px-0">
            <Link href="/settings">
              <Settings className="h-4 w-4" />
              Goals, weights & encryption
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            You own everything. Export it or erase it — no questions asked.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild variant="secondary" className="w-full">
            <a href="/api/export" download>
              <Download className="h-4 w-4" />
              Export all data (JSON)
            </a>
          </Button>

          <div className="rounded-md border border-accent-danger/30 bg-accent-danger/5 p-4">
            <p className="text-sm font-medium text-accent-danger">Delete account</p>
            <p className="mt-1 text-xs text-text-secondary">
              Permanently erases your account, entries, and AI memory. This
              cannot be undone. Type <span className="font-mono">DELETE</span> to
              confirm.
            </p>
            <div className="mt-3 flex gap-2">
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                aria-label="Type DELETE to confirm"
              />
              <Button
                variant="destructive"
                disabled={confirmText !== "DELETE" || deleting}
                onClick={deleteAccount}
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
}
