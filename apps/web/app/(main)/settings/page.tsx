import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/SettingsView";
import { aiProviderName, isAiEnabled } from "@/lib/ai/provider";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = (await getSessionUser())!;
  const settings = await getRepo().getSettings(user.id);
  return (
    <SettingsView
      initialSettings={settings}
      encryptionSalt={user.encryptionSalt}
      aiProvider={aiProviderName()}
      aiEnabled={isAiEnabled()}
    />
  );
}
