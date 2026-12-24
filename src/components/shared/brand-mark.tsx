import { cn } from "@/lib/utils";

export interface BrandMarkProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ICON_SIZES = {
  sm: "size-8 rounded-lg",
  md: "size-9 rounded-[10px]",
  lg: "size-11 rounded-xl",
} as const;

const TEXT_SIZES = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
} as const;

export function BrandMark({
  showWordmark = true,
  size = "md",
  className,
}: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-xs",
          ICON_SIZES[size]
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-[60%]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 4.5V19.5M4.5 12H19.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            cx="12"
            cy="12"
            r="9.25"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />
        </svg>
      </span>

      {showWordmark ? (
        <span
          className={cn(
            "font-heading font-bold tracking-tight text-foreground",
            TEXT_SIZES[size]
          )}
        >
          Care<span className="text-primary">Sync</span>
        </span>
      ) : null}
    </span>
  );
}
