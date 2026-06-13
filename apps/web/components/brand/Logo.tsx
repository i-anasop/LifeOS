import { cn } from "@/lib/utils/cn";

/**
 * LifeOS brand mark — a thick gradient ring with soft glossy highlights.
 * The ring is the app's signature: it echoes the daily ScoreRing (your life,
 * measured 0–100) on the indigo→pink→coral gradient. Used for the header,
 * landing, login, favicon, and PWA icons so the identity is consistent.
 */
export function LogoMark({
  size = 32,
  className,
  tile = false,
}: {
  size?: number;
  className?: string;
  /** Render on a white rounded tile (for app-icon / favicon contexts). */
  tile?: boolean;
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
        <linearGradient
          id="lifeos-ring"
          x1="16"
          y1="14"
          x2="84"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="0.5" stopColor="#EC4899" />
          <stop offset="1" stopColor="#FB7747" />
        </linearGradient>
        <filter id="lifeos-gloss" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      {tile && <rect x="0" y="0" width="100" height="100" rx="24" fill="white" />}

      <circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke="url(#lifeos-ring)"
        strokeWidth="15"
      />
      {/* glossy highlights */}
      <circle cx="72" cy="29" r="7.5" fill="white" opacity="0.5" filter="url(#lifeos-gloss)" />
      <circle cx="29" cy="72" r="6" fill="white" opacity="0.42" filter="url(#lifeos-gloss)" />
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
      <LogoMark size={size} />
      {showWord && (
        <span className="font-display text-lg font-semibold tracking-tight">
          LifeOS
        </span>
      )}
    </span>
  );
}
