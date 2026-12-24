"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Headphones, RefreshCw, XCircle } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { canRetryFromPaymentRecord } from "@/features/payments/utils/payment-status.utils";
import { formatCurrency } from "@/utils";

export interface PaymentFailedProps {
  payment: PaymentStatusRecord;
}

export function PaymentFailed({ payment }: PaymentFailedProps) {
  const prefersReducedMotion = useReducedMotion();
  const retryAllowed = canRetryFromPaymentRecord(payment);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8"
    >
      <div className="space-y-3 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-destructive-subtle text-destructive">
          <XCircle className="size-8" aria-hidden="true" />
        </span>

        <div className="space-y-1.5">
          {payment.isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Payment
            </Badge>
          ) : null}

          <h1
            tabIndex={-1}
            className="font-heading text-2xl font-bold tracking-tight text-foreground outline-none sm:text-3xl"
          >
            Payment Could Not Be Completed
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground">
            {payment.failureMessage ||
              "We couldn't verify a successful payment for this appointment. Review your appointment status or retry while your reservation remains active."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TransactionReference
          label="Appointment Reference"
          value={payment.appointmentReference}
          copiedToastMessage="Appointment reference copied."
        />
        <TransactionReference
          label="Payment Attempt Reference"
          value={payment.transactionId}
          copiedToastMessage="Transaction ID copied."
        />
      </div>

      <Separator />

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Current Payment Status</dt>
          <dd>
            <StatusBadge status={payment.paymentStatus} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Appointment Status</dt>
          <dd>
            <StatusBadge status={payment.appointmentStatus} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted-foreground">Consultation Amount</dt>
          <dd className="font-heading text-base font-bold text-foreground">
            {formatCurrency(payment.amount)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border/80 pt-4">
        {retryAllowed ? (
          <Button asChild className="gap-2">
            <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Retry Payment</span>
            </Link>
          </Button>
        ) : payment.doctor?.id ? (
          <Button asChild>
            <Link href={ROUTE_HELPERS.bookDoctor(payment.doctor.id)}>
              Choose Another Appointment
            </Link>
          </Button>
        ) : (
          <Button asChild>
            <Link href={PUBLIC_ROUTES.DOCTORS}>Find Specialists</Link>
          </Button>
        )}

        <Button asChild variant="outline">
          <Link
            href={ROUTE_HELPERS.patientAppointmentDetails(
              payment.appointmentId
            )}
          >
            View Appointment
          </Link>
        </Button>

        <Button asChild variant="outline">
          <Link href={PATIENT_ROUTES.PAYMENTS}>Payment History</Link>
        </Button>

        <Button asChild variant="ghost" className="gap-1.5 text-primary">
          <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
            <Headphones className="size-4" aria-hidden="true" />
            <span>Contact Support</span>
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
