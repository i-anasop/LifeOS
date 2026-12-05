import type { Metadata } from "next";
import { DeskScale } from "@/components/nav/DeskScale";

export const metadata: Metadata = {
  title: "Sahar",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="scrollbar-none h-dvh overflow-y-auto">
      <DeskScale />
      {children}
    </div>
  );
}
