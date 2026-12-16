import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  onClick?: () => void;
  tone?: "dark" | "light";
  showWordmark?: boolean;
  sealClassName?: string;
}

/**
 * Crisp vector emblem for THE STUDIO R – HOME INTERIORS,
 * built around the brand's double-ring circular seal and architectural R frame.
 */
export function BrandSeal({
  tone = "dark",
  className = "size-11",
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const fg = tone === "dark" ? "#08295B" : "#FFFFFF";
  const bg = tone === "dark" ? "#FFFFFF" : "#08295B";

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="94" fill={bg} stroke={fg} strokeWidth="6.5" />
      <circle cx="100" cy="100" r="81" fill="none" stroke={fg} strokeWidth="2.5" />

      {/* Central horizontal brand band */}
      <rect x="20" y="68" width="160" height="64" fill={fg} />

      {/* Stylized architectural R frame */}
      <path
        d="M29 74 V126 M29 75 H144 C166 75 166 103 144 103 H29 M143 103 L162 126"
        fill="none"
        stroke={bg}
        strokeWidth="4"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <rect x="25" y="73" width="6" height="54" fill={bg} />

      {/* Brand title & subtitle inside frame */}
      <text
        x="95"
        y="95"
        textAnchor="middle"
        fill={bg}
        fontSize="15.4"
        fontWeight="400"
        letterSpacing="0.8"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        THE STUDIO R
      </text>
      <text
        x="95"
        y="119"
        textAnchor="middle"
        fill={bg}
        fontSize="9.8"
        fontWeight="500"
        letterSpacing="2.2"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        HOME INTERIORS
      </text>
    </svg>
  );
}

export function Logo({
  className,
  onClick,
  tone = "dark",
  showWordmark = true,
  sealClassName = "size-11 sm:size-12",
}: LogoProps) {
  const isLight = tone === "light";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="The Studio R — Home Interiors, home"
      className={cn(
        "group inline-flex items-center gap-3.5 transition-opacity hover:opacity-95",
        isLight ? "text-white" : "text-navy",
        className,
      )}
    >
      <BrandSeal
        tone={tone}
        className={cn(
          "transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]",
          sealClassName,
        )}
      />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-serif text-[1.28rem] tracking-[-0.01em] whitespace-nowrap sm:text-[1.42rem]",
              isLight ? "text-white" : "text-navy",
            )}
          >
            The Studio R
          </span>
          <span
            className={cn(
              "mt-1 hidden text-[0.68rem] font-semibold tracking-[0.16em] whitespace-nowrap uppercase sm:block",
              isLight ? "text-slate-light" : "text-muted",
            )}
          >
            Home Interiors
          </span>
        </span>
      )}
    </Link>
  );
}
