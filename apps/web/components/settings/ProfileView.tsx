"use client";

/** Profile — account info, data export/delete (US-09), logout. */
import { Download, Globe, LogOut, Mail, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useKeyStore } from "@/lib/encryption/key-store";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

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

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    lock();
    router.push("/login");
    router.refresh();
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
            You own everything. Export a full copy anytime, or permanently
            erase your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild variant="secondary" className="w-full">
            <a href="/api/export" download>
              <Download className="h-4 w-4" />
              Export all data (JSON)
            </a>
          </Button>

          <DeleteAccountDialog email={email} />
        </CardContent>
      </Card>

      <Button variant="outline" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
}
