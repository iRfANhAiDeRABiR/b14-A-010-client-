"use client";

import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface BookingStepNavigationProps {
  canGoBack: boolean;
  onBack: () => void;
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  helperNote?: string;
}

export function BookingStepNavigation({
  canGoBack,
  onBack,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  primaryLoading = false,
  helperNote,
}: BookingStepNavigationProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-border/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {canGoBack ? (
          <Button
            type="button"
            variant="outline"
            disabled={primaryLoading}
            onClick={onBack}
            className="w-full gap-1.5 sm:w-auto"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back</span>
          </Button>
        ) : helperNote ? (
          <p className="text-xs text-muted-foreground">{helperNote}</p>
        ) : null}
      </div>

      <Button
        type="button"
        size="lg"
        disabled={primaryDisabled || primaryLoading}
        onClick={onPrimary}
        className="h-11 w-full gap-2 sm:w-auto sm:min-w-[190px]"
      >
        {primaryLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            <span>Reserving...</span>
          </>
        ) : (
          <>
            <span>{primaryLabel}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </div>
  );
}
