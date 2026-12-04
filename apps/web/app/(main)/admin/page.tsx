import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminView } from "@/components/admin/AdminView";
import { isAdminEmail } from "@/lib/auth/admin";
import { getSessionUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = { title: "Studio" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || !isAdminEmail(user.email)) redirect("/dashboard");

  const repo = getRepo();
  const [users, feedback, announcements] = await Promise.all([
    repo.listAdminUsers(),
    repo.listFeedback(),
    repo.listAnnouncements(),
  ]);

  return (
    <AdminView users={users} feedback={feedback} announcements={announcements} />
  );
}
