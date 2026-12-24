"use client";

import * as React from "react";

import { PAYMENT_VERIFICATION_POLLING } from "@/constants/payments";
import { usePaymentStatus } from "@/features/payments/hooks/use-payment-status";
import { isPaymentVerificationInProgress } from "@/features/payments/utils/payment-status.utils";

export interface UsePaymentVerificationOptions {
  reference: string | null;
  pollIntervalMs?: number;
  maxAttempts?: number;
}

/**
 * Bounded verification polling for gateway return pages (`/success`, `/fail`, `/cancel`):
 * - Performs immediate authenticated status retrieval
 * - Polls every `pollIntervalMs` ONLY while backend reports `PENDING` or `PROCESSING`
 * - Pauses automatically when browser tab is hidden and rechecks when returning to tab
 * - Stops automatically once a definitive status arrives or `maxAttempts` is reached
 *   (transitioning cleanly to a manual "Check Payment Status" action rather than marking failed)
 */
export function usePaymentVerification({
  reference,
  pollIntervalMs = PAYMENT_VERIFICATION_POLLING.INTERVAL_MS,
  maxAttempts = PAYMENT_VERIFICATION_POLLING.MAX_ATTEMPTS,
}: UsePaymentVerificationOptions) {
  const statusQuery = usePaymentStatus({
    reference,
    enabled: Boolean(reference),
  });

  const [pollAttempts, setPollAttempts] = React.useState(0);
  const [trackedRef, setTrackedRef] = React.useState(reference);

  if (reference !== trackedRef) {
    setTrackedRef(reference);
    setPollAttempts(0);
  }

  const stillProcessing = isPaymentVerificationInProgress(statusQuery.payment);
  const hasReachedMaxAttempts = pollAttempts >= maxAttempts;
  const shouldPoll =
    Boolean(reference) &&
    stillProcessing &&
    !hasReachedMaxAttempts &&
    !statusQuery.isError;

  const refetchRef = React.useRef(statusQuery.refetch);
  React.useEffect(() => {
    refetchRef.current = statusQuery.refetch;
  }, [statusQuery.refetch]);

  React.useEffect(() => {
    if (!shouldPoll) {
      return;
    }

    const triggerPoll = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }

      setPollAttempts((prev) => {
        if (prev >= maxAttempts) {
          return prev;
        }
        return prev + 1;
      });
      void refetchRef.current();
    };

    const timerId = window.setInterval(triggerPoll, pollIntervalMs);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refetchRef.current();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [shouldPoll, pollIntervalMs, maxAttempts]);

  const manualRecheck = React.useCallback(async () => {
    setPollAttempts(0);
    return statusQuery.refetch();
  }, [statusQuery]);

  return {
    ...statusQuery,
    pollAttempts,
    maxAttempts,
    isPolling: shouldPoll,
    hasTimedOutVerification: stillProcessing && hasReachedMaxAttempts,
    manualRecheck,
  };
}
