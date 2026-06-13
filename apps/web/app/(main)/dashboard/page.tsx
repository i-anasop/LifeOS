import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/services/dashboard";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = (await getSessionUser())!;
  const data = await getDashboardData(user);
  return (
    <DashboardView
      data={data}
      name={user.displayName?.trim() || user.email.split("@")[0]}
    />
  );
}
