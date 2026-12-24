import Link from "next/link";

import { cn } from "@/lib/utils";

export type BrandLogoVariant = "default" | "light" | "dark" | "icon-only";
export type BrandLogoSize = "sm" | "md" | "lg";

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  href?: string;
  className?: string;
  onClick?: () => void;
}

const SYMBOL_SIZES: Record<BrandLogoSize, string> = {
  sm: "size-8 rounded-[9px]",
  md: "size-8 sm:size-9 rounded-[10px]",
  lg: "size-9 sm:size-10 rounded-xl",
};

const WORDMARK_SIZES: Record<BrandLogoSize, string> = {
  sm: "text-[1.3125rem] leading-none",
  md: "text-[1.375rem] sm:text-2xl leading-none",
  lg: "text-2xl sm:text-[1.625rem] leading-none",
};

const SYMBOL_SURFACE_STYLES: Record<BrandLogoVariant, string> = {
  default: "bg-brand-700 text-white dark:bg-primary dark:text-primary-foreground",
  light: "bg-brand-500 text-brand-950",
  dark: "bg-brand-700 text-white",
  "icon-only":
    "bg-brand-700 text-white dark:bg-primary dark:text-primary-foreground",
};

const CARE_WORD_STYLES: Record<Exclude<BrandLogoVariant, "icon-only">, string> =
  {
    default: "text-navy dark:text-foreground",
    light: "text-footer-foreground",
    dark: "text-navy",
  };

const SYNC_WORD_STYLES: Record<Exclude<BrandLogoVariant, "icon-only">, string> =
  {
    default: "text-primary",
    light: "text-footer-accent",
    dark: "text-brand-700",
  };

export function CareSyncSymbol({
  variant = "default",
  size = "md",
  className,
}: {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center shadow-2xs transition-transform duration-200 group-hover/logo:scale-[1.03]",
        SYMBOL_SIZES[size],
        SYMBOL_SURFACE_STYLES[variant],
        className
      )}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="size-full p-1.5"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="16.25"
          y="5.5"
          width="7.5"
          height="29"
          rx="2.5"
          fill="currentColor"
          fillOpacity="0.24"
        />
        <rect
          x="5.5"
          y="16.25"
          width="29"
          height="7.5"
          rx="2.5"
          fill="currentColor"
          fillOpacity="0.24"
        />
        <path
          d="M6.5 20.25H13.2L16.3 12.25L20.1 27.75L23.5 16.75L26 20.25H33.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({
  variant = "default",
  size = "md",
  href,
  className,
  onClick,
}: BrandLogoProps) {
  const showWordmark = variant !== "icon-only";
  const textVariant = variant === "icon-only" ? "default" : variant;

  const content = (
    <span
      className={cn(
        "group/logo inline-flex shrink-0 items-center gap-2.5 select-none",
        className
      )}
    >
      <CareSyncSymbol variant={variant} size={size} />
      {showWordmark ? (
        <span
          className={cn(
            "font-heading font-bold tracking-[-0.025em]",
            WORDMARK_SIZES[size]
          )}
        >
          <span className={CARE_WORD_STYLES[textVariant]}>Care</span>
          <span className={SYNC_WORD_STYLES[textVariant]}>Sync</span>
        </span>
      ) : null}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label="CareSync — Go to homepage"
        className="inline-flex shrink-0 items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        {content}
      </Link>
    );
  }

  return content;
}
