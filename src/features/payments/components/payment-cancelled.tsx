"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Ban, CreditCard, Headphones, Home } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { ReservationCountdown } from "@/features/appointments/components/reservation-countdown";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { canRetryFromPaymentRecord } from "@/features/payments/utils/payment-status.utils";
import { formatCurrency } from "@/utils";

export interface PaymentCancelledProps {
  payment: PaymentStatusRecord;
  onReconcile?: () => void;
}

export function PaymentCancelled({
  payment,
  onReconcile,
}: PaymentCancelledProps) {
  const prefersReducedMotion = useReducedMotion();
  const canResume = canRetryFromPaymentRecord(payment);
  const isAppointmentStillPending =
    payment.appointmentStatus === "Pending" && payment.paymentStatus === "Unpaid";

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8"
    >
      <div className="space-y-3 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-warning-subtle text-warning">
          <Ban className="size-8" aria-hidden="true" />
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
            Payment Cancelled
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground">
            {isAppointmentStillPending
              ? "The payment checkout was cancelled. Your appointment reservation is still pending until the hold expires or you choose to cancel it."
              : "The payment process was cancelled. Review your latest appointment status below."}
          </p>
        </div>
      </div>

      <TransactionReference
        label="Appointment Reference"
        value={payment.appointmentReference}
        copiedToastMessage="Appointment reference copied."
      />

      {canResume && payment.reservationExpiresAt ? (
        <ReservationCountdown
          reservationExpiresAt={payment.reservationExpiresAt}
          serverTime={payment.serverTime}
          active
          onExpire={onReconcile}
        />
      ) : null}

      <Separator />

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Appointment Status</dt>
          <dd>
            <StatusBadge status={payment.appointmentStatus} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Payment Status</dt>
          <dd>
            <StatusBadge status={payment.paymentStatus} />
          </dd>
        </div>
        {payment.doctor?.name ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Doctor</dt>
            <dd className="font-semibold text-foreground">
              {payment.doctor.name}
            </dd>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted-foreground">Amount Due</dt>
          <dd className="font-heading text-base font-bold text-foreground">
            {formatCurrency(payment.amount)}
          </dd>
        </div>
      </dl>

      <div className="space-y-3 border-t border-border/80 pt-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {canResume ? (
            <Button asChild className="gap-2">
              <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
                <CreditCard className="size-4" aria-hidden="true" />
                <span>Resume Payment</span>
              </Link>
            </Button>
          ) : payment.doctor?.id ? (
            <Button asChild>
              <Link href={ROUTE_HELPERS.bookDoctor(payment.doctor.id)}>
                Choose Another Appointment
              </Link>
            </Button>
          ) : null}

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
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs">
          <Link
            href={ROUTE_HELPERS.contactWithSubject("payment")}
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <Headphones className="size-3.5" aria-hidden="true" />
            <span>Contact Support</span>
          </Link>

          <Link
            href={PUBLIC_ROUTES.HOME}
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
          >
            <Home className="size-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
