"use client";

import { AlertTriangle, Clock } from "lucide-react";

import { useReservationCountdown } from "@/features/appointments/hooks/use-reservation-countdown";
import {
  formatCountdownAccessible,
  formatCountdownClock,
} from "@/features/appointments/utils/booking.utils";
import { cn } from "@/lib/utils";

export interface ReservationCountdownProps {
  reservationExpiresAt: string | null | undefined;
  serverTime?: string | null;
  active: boolean;
  onExpire?: () => void;
  className?: string;
}

export function ReservationCountdown({
  reservationExpiresAt,
  serverTime,
  active,
  onExpire,
  className,
}: ReservationCountdownProps) {
  const {
    remainingSeconds,
    isExpired,
    isApproachingExpiry,
    hasExpiryTimestamp,
  } = useReservationCountdown({
    reservationExpiresAt,
    serverTime,
    active,
    onExpire,
  });

  if (!active || !hasExpiryTimestamp) {
    return null;
  }

  // Only announce key milestones to assistive technology — never every second
  const milestoneAnnouncement = isExpired
    ? "Your reservation hold has expired."
    : remainingSeconds === 120
      ? "Two minutes remaining to complete payment for your reservation."
      : remainingSeconds === 30
        ? "Thirty seconds remaining to complete payment for your reservation."
        : "";

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3.5 transition-colors",
        isExpired
          ? "border-destructive-border bg-destructive-subtle/50 text-destructive"
          : isApproachingExpiry
            ? "border-warning-border bg-warning-subtle/60 text-warning"
            : "border-primary/25 bg-accent/55 text-foreground",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {isExpired || isApproachingExpiry ? (
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
          )}

          <div className="space-y-0.5">
            <p className="text-xs font-semibold tracking-wide uppercase">
              {isExpired
                ? "Reservation Hold Expired"
                : isApproachingExpiry
                  ? "Hold Expiring Soon"
                  : "Reservation Expires In"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isExpired
                ? "Your reservation has expired."
                : "Complete payment before the hold ends to confirm this slot."}
            </p>
          </div>
        </div>

        <time
          dateTime={reservationExpiresAt ?? undefined}
          aria-label={formatCountdownAccessible(remainingSeconds)}
          className={cn(
            "font-mono text-2xl font-bold tracking-wider tabular-nums",
            isExpired
              ? "text-destructive"
              : isApproachingExpiry
                ? "text-warning"
                : "text-primary"
          )}
        >
          {formatCountdownClock(remainingSeconds)}
        </time>
      </div>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {milestoneAnnouncement}
      </span>
    </div>
  );
}
