import type { Metadata } from "next";
import { ProfileView } from "@/components/settings/ProfileView";
import { isAdminEmail } from "@/lib/auth/admin";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = (await getSessionUser())!;
  const settings = await getRepo().getSettings(user.id);
  return (
    <ProfileView
      email={user.email}
      timezone={user.timezone}
      displayName={user.displayName ?? null}
      avatar={user.avatar ?? null}
      isDemo={!!user.isDemo}
      isAdmin={isAdminEmail(user.email)}
      goals={{
        calorieTarget: settings.calorieTarget ?? null,
        proteinTarget: settings.proteinTarget ?? null,
        gymDaysPerWeek: settings.gymDaysPerWeek ?? null,
        carbsTarget: settings.carbsTarget ?? null,
        fatsTarget: settings.fatsTarget ?? null,
        waterTargetMl: settings.waterTargetMl ?? null,
      }}
    />
  );
}
