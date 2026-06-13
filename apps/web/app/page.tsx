import { redirect } from "next/navigation";
import { LandingView } from "@/components/landing/LandingView";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return <LandingView />;
}
