import { LogoMark } from "@/components/brand/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <LogoMark size={56} className="animate-pulse" />
      <p className="text-sm text-text-secondary">Sahar</p>
    </div>
  );
}
