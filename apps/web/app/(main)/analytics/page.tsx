import type { Metadata } from "next";
import { AnalyticsView } from "@/components/analytics/AnalyticsView";
import { isAiEnabled } from "@/lib/ai/provider";
import { getSessionUser } from "@/lib/auth/session";
import { getAnalyticsData } from "@/lib/services/analytics";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = (await getSessionUser())!;
  const data = await getAnalyticsData(user);
  return <AnalyticsView data={data} aiEnabled={isAiEnabled()} />;
}
