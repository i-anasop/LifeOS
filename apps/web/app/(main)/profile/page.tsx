import type { Metadata } from "next";
import { ProfileView } from "@/components/settings/ProfileView";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = (await getSessionUser())!;
  return (
    <ProfileView
      email={user.email}
      timezone={user.timezone}
      isDemo={!!user.isDemo}
    />
  );
}
