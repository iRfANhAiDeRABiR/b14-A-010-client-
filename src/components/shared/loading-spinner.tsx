import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const SPINNER_SIZES = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
} as const;

const TEXT_SIZES = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
} as const;

export interface LoadingSpinnerProps {
  size?: keyof typeof SPINNER_SIZES;
  label?: string;
  srLabel?: string;
  centered?: boolean;
  className?: string;
}

export function LoadingSpinner({
  size = "md",
  label,
  srLabel = "Loading content",
  centered = false,
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2.5 text-muted-foreground",
        centered && "flex w-full flex-col justify-center py-8 text-center",
        className
      )}
    >
      <Loader2
        className={cn("animate-spin text-primary", SPINNER_SIZES[size])}
        aria-hidden="true"
      />
      {label ? (
        <span className={cn("font-medium text-muted-foreground", TEXT_SIZES[size])}>
          {label}
        </span>
      ) : (
        <span className="sr-only">{srLabel}</span>
      )}
    </div>
  );
}
