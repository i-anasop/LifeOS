import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingView } from "@/components/auth/OnboardingView";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Set up" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return <OnboardingView encryptionSalt={user.encryptionSalt} />;
}
