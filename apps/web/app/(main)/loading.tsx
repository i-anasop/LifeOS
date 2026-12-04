import { LogoMark } from "@/components/brand/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <LogoMark size={52} className="animate-pulse" />
      <p className="text-sm text-text-secondary">Opening your day…</p>
    </div>
  );
}
