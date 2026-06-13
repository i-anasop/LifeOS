import { redirect } from "next/navigation";
import { BottomNav } from "@/components/nav/BottomNav";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh md:pl-60">
      <BottomNav />
      <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 md:pt-10 lg:max-w-3xl">
        {children}
      </main>
    </div>
  );
}
