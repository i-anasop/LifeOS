import { cn } from "@/lib/utils/cn";

/**
 * LifeOS brand mark — a star-and-crescent (hilal) on the signature
 * indigo→pink gradient tile. The crescent grounds the app in Islamic
 * practice (and the moon of nightly reflection); the gradient ties it to
 * the design system. Used for the header, landing, login, favicon, and PWA
 * icons so the identity is consistent everywhere.
 */
export function LogoMark({
  size = 32,
  className,
  rounded = true,
}: {
  size?: number;
  className?: string;
  rounded?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role="img"
      aria-label="LifeOS"
    >
      <defs>
        <linearGradient id="lifeos-grad" x1="0" y1="0" x2="100" y2="100"
          gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6366F1" />
          <stop offset="0.55" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
        {/* crescent = big circle minus an offset circle */}
        <mask id="lifeos-moon">
          <circle cx="54" cy="52" r="30" fill="white" />
          <circle cx="67" cy="44" r="25.5" fill="black" />
        </mask>
      </defs>

      <rect
        x="0"
        y="0"
        width="100"
        height="100"
        rx={rounded ? 24 : 0}
        fill="url(#lifeos-grad)"
      />
      {/* crescent */}
      <circle cx="54" cy="52" r="30" fill="white" mask="url(#lifeos-moon)" />
      {/* four-point star (sparkle) in the crescent's opening */}
      <path
        d="M71 33 L74.2 41.8 L83 45 L74.2 48.2 L71 57 L67.8 48.2 L59 45 L67.8 41.8 Z"
        fill="white"
      />
    </svg>
  );
}

/** Mark + wordmark, for headers and marketing surfaces. */
export function Logo({
  size = 32,
  className,
  showWord = true,
}: {
  size?: number;
  className?: string;
  showWord?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} className="shadow-glow rounded-[24%]" />
      {showWord && (
        <span className="font-display text-lg font-semibold tracking-tight">
          LifeOS
        </span>
      )}
    </span>
  );
}
