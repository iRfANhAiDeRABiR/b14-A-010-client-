"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Headphones } from "lucide-react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { PaymentCancelled } from "@/features/payments/components/payment-cancelled";
import { PaymentExpired } from "@/features/payments/components/payment-expired";
import { PaymentFailed } from "@/features/payments/components/payment-failed";
import { PaymentSuccess } from "@/features/payments/components/payment-success";
import { PaymentVerification } from "@/features/payments/components/payment-verification";
import { usePaymentVerification } from "@/features/payments/hooks/use-payment-verification";
import { parseSafePaymentReference } from "@/features/payments/schemas/payment.schema";
import type { PaymentResultRouteKind } from "@/features/payments/types/payment.types";
import {
  mapPaymentErrorMessage,
  resolvePaymentResultView,
} from "@/features/payments/utils/payment-status.utils";

export interface PaymentResultLayoutProps {
  routeHint: PaymentResultRouteKind;
}

/**
 * Shared authoritative result resolver for `/success`, `/fail`, and `/cancel`.
 * Never infers payment outcome from the pathname or query parameters like `?paid=true`.
 * Always retrieves authenticated backend transaction status by opaque `?ref=`.
 */
export function PaymentResultLayout({ routeHint }: PaymentResultLayoutProps) {
  const searchParams = useSearchParams();
  const safeRef = parseSafePaymentReference(searchParams.get("ref"));

  const {
    payment,
    isPending,
    isFetching,
    isError,
    isNotFound,
    isForbidden,
    error,
    hasTimedOutVerification,
    manualRecheck,
  } = usePaymentVerification({ reference: safeRef });

  // Scenario G: Missing or malformed reference (e.g. visiting /success directly)
  if (!safeRef) {
    return (
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-xl space-y-4">
          <ErrorState
            title="Unable to locate this payment"
            message="No valid payment reference was provided. For security, CareSync only confirms payments after verifying an authorized transaction reference."
            homeHref={PATIENT_ROUTES.ROOT}
            homeLabel="Go to Patient Dashboard"
          />
          <div className="flex justify-center">
            <Button asChild variant="ghost" size="sm" className="gap-1.5 text-primary">
              <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
                <Headphones className="size-4" aria-hidden="true" />
                <span>Need help with a payment? Contact Support</span>
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  if (isPending) {
    return (
      <Container className="py-10 sm:py-14">
        <PaymentVerification reference={safeRef} isFetching={isFetching} />
      </Container>
    );
  }

  if (isForbidden) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Payment access restricted"
          message="You do not have permission to view this payment transaction."
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  if (isNotFound || (!isError && !payment)) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Unable to locate this payment"
          message="We couldn't find a verified payment record matching this reference."
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  if (isError || !payment) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Unable to verify payment status"
          message={mapPaymentErrorMessage(error)}
          onRetry={() => {
            void manualRecheck();
          }}
          homeHref={PUBLIC_ROUTES.HOME}
          homeLabel="Return Home"
        />
      </Container>
    );
  }

  const outcome = resolvePaymentResultView(payment, routeHint);

  return (
    <Container className="py-10 sm:py-14">
      {outcome === "verifying" ? (
        <PaymentVerification
          reference={safeRef}
          transactionId={payment.transactionId}
          hasTimedOut={hasTimedOutVerification}
          isFetching={isFetching}
          onRecheck={() => {
            void manualRecheck();
          }}
        />
      ) : outcome === "verified_paid_confirmed" ? (
        <PaymentSuccess payment={payment} />
      ) : outcome === "paid_requires_reconciliation" ? (
        <PaymentSuccess payment={payment} requiresReconciliation />
      ) : outcome === "expired" ? (
        <PaymentExpired
          payment={payment}
          onRefresh={() => {
            void manualRecheck();
          }}
          isRefreshing={isFetching}
        />
      ) : outcome === "cancelled" ? (
        <PaymentCancelled
          payment={payment}
          onReconcile={() => {
            void manualRecheck();
          }}
        />
      ) : (
        <PaymentFailed payment={payment} />
      )}
    </Container>
  );
}
