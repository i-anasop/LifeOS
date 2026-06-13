import { cn } from "@/lib/utils/cn";

/** Avatar — shows the user's chosen emoji, or initials on the brand gradient. */
export function Avatar({
  avatar,
  name,
  email,
  size = 64,
  className,
}: {
  avatar?: string | null;
  name?: string | null;
  email: string;
  size?: number;
  className?: string;
}) {
  const initials = (name?.trim() || email.split("@")[0])
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-mood-gradient font-display font-semibold text-white shadow-glow",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * (avatar ? 0.5 : 0.36) }}
      aria-hidden
    >
      {avatar || initials || "🌙"}
    </span>
  );
}
