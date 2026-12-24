"use client";

import * as React from "react";

import { RESERVATION_WARNING_THRESHOLD_SECONDS } from "@/constants/appointment";
import {
  computeRemainingSeconds,
  computeServerClockOffsetMs,
} from "@/features/appointments/utils/booking.utils";

export interface UseReservationCountdownOptions {
  reservationExpiresAt: string | null | undefined;
  serverTime?: string | null;
  active: boolean;
  onExpire?: () => void;
}

export interface UseReservationCountdownResult {
  remainingSeconds: number;
  isExpired: boolean;
  isApproachingExpiry: boolean;
  hasExpiryTimestamp: boolean;
}

/**
 * Isolated timestamp-based reservation countdown.
 * Computes remaining time against `reservationExpiresAt` (adjusted by `serverTime` offset)
 * on every tick and on tab visibility return, never drifting across sleep or inactive tabs.
 */
export function useReservationCountdown({
  reservationExpiresAt,
  serverTime,
  active,
  onExpire,
}: UseReservationCountdownOptions): UseReservationCountdownResult {
  const expiredNotifiedForRef = React.useRef<string | null>(null);
  const onExpireRef = React.useRef(onExpire);

  React.useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // Capture server-vs-client offset at the time serverTime is received
  const [clockState, setClockState] = React.useState(() => ({
    serverTime: serverTime ?? null,
    offsetMs: computeServerClockOffsetMs(serverTime),
  }));

  if ((serverTime ?? null) !== clockState.serverTime) {
    setClockState({
      serverTime: serverTime ?? null,
      offsetMs: computeServerClockOffsetMs(serverTime),
    });
  }

  const [tickNow, setTickNow] = React.useState<number>(() => Date.now());

  const hasExpiryTimestamp = Boolean(
    reservationExpiresAt &&
      Number.isFinite(new Date(reservationExpiresAt).getTime())
  );

  const remainingSeconds =
    active && hasExpiryTimestamp
      ? computeRemainingSeconds(
          reservationExpiresAt,
          clockState.offsetMs,
          tickNow
        )
      : 0;

  const isExpired = active && hasExpiryTimestamp && remainingSeconds <= 0;

  // Notify parent once when the authoritative countdown reaches zero
  React.useEffect(() => {
    if (
      isExpired &&
      reservationExpiresAt &&
      expiredNotifiedForRef.current !== reservationExpiresAt
    ) {
      expiredNotifiedForRef.current = reservationExpiresAt;
      onExpireRef.current?.();
    }
  }, [isExpired, reservationExpiresAt]);

  // Interval + visibilitychange synchronization (setState only inside async callbacks)
  React.useEffect(() => {
    if (!active || !hasExpiryTimestamp || isExpired) {
      return;
    }

    const handleTick = () => {
      setTickNow(Date.now());
    };

    const intervalId = window.setInterval(handleTick, 1000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setTickNow(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [active, hasExpiryTimestamp, isExpired]);

  const isApproachingExpiry =
    active &&
    hasExpiryTimestamp &&
    remainingSeconds > 0 &&
    remainingSeconds <= RESERVATION_WARNING_THRESHOLD_SECONDS;

  return {
    remainingSeconds,
    isExpired,
    isApproachingExpiry,
    hasExpiryTimestamp,
  };
}
