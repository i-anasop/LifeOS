import type { Metadata } from "next";
import { TimelineView } from "@/components/ai/TimelineView";
import { getSessionUser } from "@/lib/auth/session";
import { getTimelineMoments } from "@/lib/services/timeline";

export const metadata: Metadata = { title: "Memory Timeline" };
export const dynamic = "force-dynamic";

export default async function MemoryTimelinePage() {
  const user = (await getSessionUser())!;
  const moments = await getTimelineMoments(user);
  return <TimelineView moments={moments} />;
}
