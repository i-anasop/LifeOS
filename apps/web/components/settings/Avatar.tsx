import { cn } from "@/lib/utils/cn";

/** Avatar — shows the user's uploaded photo (a data URL), or their initials
 *  on the brand gradient when no photo is set. */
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
  const hasPhoto = !!avatar && avatar.startsWith("data:");

  const initials = (name?.trim() || email.split("@")[0])
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  if (hasPhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatar as string}
        alt={name ?? "Profile photo"}
        width={size}
        height={size}
        className={cn(
          "shrink-0 rounded-full object-cover shadow-glow",
          className,
        )}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-mood-gradient font-display font-semibold text-white shadow-glow",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initials || "🌙"}
    </span>
  );
}
