"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface BookingConflictAlertProps {
  message: string;
  preservedNotesHint?: boolean;
  onRefreshSlots?: () => void;
  isRefreshing?: boolean;
}

export function BookingConflictAlert({
  message,
  preservedNotesHint = false,
  onRefreshSlots,
  isRefreshing = false,
}: BookingConflictAlertProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-warning-border bg-warning-subtle/60 p-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-warning shadow-2xs">
          <AlertTriangle className="size-4" aria-hidden="true" />
        </span>

        <div className="space-y-1 text-sm">
          <p className="font-semibold text-foreground">{message}</p>
          {preservedNotesHint ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your consultation reason and medical history have been preserved.
              Choose another open time slot below to continue.
            </p>
          ) : null}
        </div>
      </div>

      {onRefreshSlots ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isRefreshing}
          onClick={onRefreshSlots}
          className="shrink-0 gap-1.5 bg-card"
        >
          <RefreshCw
            className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Refresh Slots</span>
        </Button>
      ) : null}
    </div>
  );
}
