import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AdminView } from "@/components/admin/AdminView";
import { ADMIN_COOKIE, adminCookieValid } from "@/lib/auth/admin-gate";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = {
  title: "Sahar",
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!(await adminCookieValid(token))) notFound();

  const repo = getRepo();
  const [users, feedback, announcements] = await Promise.all([
    repo.listAdminUsers(),
    repo.listFeedback(),
    repo.listAnnouncements(),
  ]);

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6">
      <AdminView users={users} feedback={feedback} announcements={announcements} />
    </main>
  );
}
