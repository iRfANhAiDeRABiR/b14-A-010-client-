"use client";

import { BadgeCheck } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface VerificationBadgeProps {
  isVerified: boolean;
  variant?: "overlay" | "inline";
  className?: string;
}

export function VerificationBadge({
  isVerified,
  variant = "overlay",
  className,
}: VerificationBadgeProps) {
  if (!isVerified) {
    return null;
  }

  const badge =
    variant === "overlay" ? (
      <span
        aria-label="Verified medical specialist"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-primary/25 bg-card/95 px-2.5 py-1 text-[11px] font-semibold text-primary shadow-xs backdrop-blur-xs",
          className
        )}
      >
        <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Verified</span>
      </span>
    ) : (
      <span
        aria-label="Verified medical specialist"
        className={cn(
          "inline-flex items-center text-primary",
          className
        )}
      >
        <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
      </span>
    );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent side="top">Verified medical specialist</TooltipContent>
    </Tooltip>
  );
}
