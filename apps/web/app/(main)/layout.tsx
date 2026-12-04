import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { AnnouncementBanner } from "@/components/nav/AnnouncementBanner";
import { BottomNav } from "@/components/nav/BottomNav";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import type { VisibleAnnouncement } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  let announcements: VisibleAnnouncement[] = [];
  try {
    announcements = await getRepo().listVisibleAnnouncements(user.id);
  } catch (error) {
    console.error("[announcements] unavailable");
    if (process.env.NODE_ENV !== "production") console.error(error);
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[720px] flex-col">
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 pb-8 pt-4 md:px-6 md:pb-10 md:pt-8">
        <div className="mb-3 flex justify-end">
          <ThemeToggle />
        </div>
        <AnnouncementBanner items={announcements} />
        {children}
      </main>
      <div className="shrink-0 px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
        <BottomNav />
      </div>
    </div>
  );
}
