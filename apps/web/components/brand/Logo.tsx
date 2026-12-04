import { useId } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Safar mark — the green rounded square and white abstract path Momin chose.
 * Paths match the supplied logo.svg (#18B566).
 */
export function LogoMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
  /** Kept so older call sites still compile. The mark is always the tile. */
  tile?: boolean;
}) {
  const rawId = useId().replace(/:/g, "");
  const edge = `safar-edge-${rawId}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 45 45"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role="img"
      aria-label="Safar"
    >
      <rect x="0.5" y="0.36" width="44" height="44" rx="9.5" fill="#18B566" />
      <rect
        x="1.42"
        y="1.28"
        width="42.17"
        height="42.17"
        rx="8.58"
        stroke={`url(#${edge})`}
        strokeWidth="1.83"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.75 14.358C10.75 16.5671 12.5409 18.358 14.7501 18.358H18.2501C22.3923 18.358 25.7502 15.0001 25.7502 10.8579V10.3579H14.7501C12.5409 10.3579 10.75 12.1488 10.75 14.358ZM10.75 22.3581C10.75 24.5673 12.5409 26.3582 14.7501 26.3582H18.2159C14.0895 26.3766 10.75 29.7274 10.75 33.8582V34.3582H21.7502C23.9593 34.3582 25.7502 32.5674 25.7502 30.3582C25.7502 28.1547 23.9686 26.3674 21.7673 26.3582C23.9686 26.3489 25.7502 24.5616 25.7502 22.3581C25.7502 20.149 23.9594 18.3581 21.7502 18.3581H14.7501C12.5409 18.3581 10.75 20.149 10.75 22.3581ZM34.737 10.358C30.8775 10.358 27.7488 13.4867 27.7488 17.3461V18.8569L27.7488 18.8717L27.7724 34.3588C31.6318 34.3529 34.7558 31.2195 34.7499 27.36L34.7476 25.8493C34.7474 25.7225 34.7438 25.5965 34.737 25.4714V10.358Z"
        fill="white"
      />
      <defs>
        <linearGradient id={edge} x1="22.5" y1="0.36" x2="22.5" y2="44.36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#26C374" />
          <stop offset="1" stopColor="#0AA758" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Mark + wordmark, matching the Safar lockup. */
export function Logo({
  size = 32,
  className,
  showWord = true,
  wordClassName,
}: {
  size?: number;
  className?: string;
  showWord?: boolean;
  wordClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWord && (
        <span
          className={cn(
            "font-display text-[1.35rem] font-semibold tracking-[-0.04em] text-text-primary",
            wordClassName,
          )}
        >
          Safar
        </span>
      )}
    </span>
  );
}
