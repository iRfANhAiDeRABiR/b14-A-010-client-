"use client";

import Link from "next/link";
import { Clock, Headphones, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { TransactionReference } from "@/features/payments/components/transaction-reference";

export interface PaymentVerificationProps {
  reference?: string | null;
  transactionId?: string | null;
  hasTimedOut?: boolean;
  isFetching?: boolean;
  onRecheck?: () => void;
}

/**
 * Intermediate verification screen shown while retrieving or polling
 * authoritative backend payment verification status. Never displays a
 * success checkmark prior to backend confirmation.
 */
export function PaymentVerification({
  reference,
  transactionId,
  hasTimedOut = false,
  isFetching = false,
  onRecheck,
}: PaymentVerificationProps) {
  const displayRef = transactionId || reference || null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8"
    >
      <div className="space-y-3 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
          {hasTimedOut ? (
            <Clock className="size-7 text-warning" aria-hidden="true" />
          ) : (
            <Loader2 className="size-7 animate-spin" aria-hidden="true" />
          )}
        </span>

        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {hasTimedOut
            ? "Payment Verification Pending"
            : "Verifying Your Payment"}
        </h1>

        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
          {hasTimedOut
            ? "Your payment is still being verified by the gateway and CareSync server. You can check its status again or return to your dashboard."
            : "We're checking the latest verified payment status for your appointment. Please keep this page open for a moment."}
        </p>
      </div>

      {displayRef ? (
        <TransactionReference
          label="Payment Reference"
          value={displayRef}
          copiedToastMessage="Payment reference copied."
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {onRecheck ? (
          <Button
            type="button"
            disabled={isFetching}
            onClick={onRecheck}
            className="gap-2"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Check Payment Status</span>
          </Button>
        ) : null}

        <Button asChild variant="outline">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>View My Appointments</Link>
        </Button>

        <Button asChild variant="ghost" className="gap-1.5 text-primary">
          <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
            <Headphones className="size-4" aria-hidden="true" />
            <span>Contact Support</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
