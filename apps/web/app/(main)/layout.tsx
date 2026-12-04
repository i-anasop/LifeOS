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
    <div className="min-h-dvh">
      <BottomNav />
      <div className="relative mx-auto h-above-dock w-full max-w-[720px]">
        <main className="h-full overflow-y-auto overscroll-y-contain px-4 pb-6 pt-4 md:px-6 md:pt-8">
          <div className="mb-3 flex justify-end">
            <ThemeToggle />
          </div>
          <AnnouncementBanner items={announcements} />
          {children}
        </main>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-4 bottom-0 h-5 bg-gradient-to-t from-background to-transparent md:inset-x-6"
        />
      </div>
    </div>
  );
}
