"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  Home,
  Hospital,
  ReceiptText,
  Stethoscope,
  Video,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { InvoiceDownloadButton } from "@/features/payments/components/invoice-download-button";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { formatCurrency, formatDate } from "@/utils";

export interface PaymentSuccessProps {
  payment: PaymentStatusRecord;
  requiresReconciliation?: boolean;
}

export function PaymentSuccess({
  payment,
  requiresReconciliation = false,
}: PaymentSuccessProps) {
  const prefersReducedMotion = useReducedMotion();
  const slotDate = payment.startAt ? getSlotDateInDhaka(payment.startAt) : null;
  const formattedAmount = formatCurrency(payment.amount);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8"
    >
      {/* Verified Header */}
      <div className="space-y-3 text-center">
        <motion.span
          initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={
            requiresReconciliation
              ? "mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-warning-subtle text-warning"
              : "mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-success-subtle text-success"
          }
        >
          {requiresReconciliation ? (
            <AlertTriangle className="size-8" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-8" aria-hidden="true" />
          )}
        </motion.span>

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
            {requiresReconciliation
              ? "Payment Received — Reconciliation Required"
              : "Payment Successful"}
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground">
            {requiresReconciliation
              ? "Your payment was verified after the temporary slot hold expired, so this consultation slot could not be automatically confirmed. Please contact CareSync Support with your transaction reference for assistance."
              : "Your payment has been verified and your appointment is confirmed."}
          </p>
        </div>
      </div>

      {/* References */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TransactionReference
          label="Transaction ID"
          value={payment.transactionId}
          copiedToastMessage="Transaction ID copied."
        />
        <TransactionReference
          label="Appointment Reference"
          value={payment.appointmentReference}
          copiedToastMessage="Appointment reference copied."
        />
      </div>

      <Separator />

      {/* Authoritative Details */}
      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Payment Status</dt>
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

        {payment.doctor?.name ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Doctor</dt>
            <dd className="text-right font-semibold text-foreground">
              {payment.doctor.name}
            </dd>
          </div>
        ) : null}

        {payment.doctor?.departmentName ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Department</dt>
            <dd className="text-right font-medium text-foreground">
              {payment.doctor.departmentName}
            </dd>
          </div>
        ) : null}

        {slotDate ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              <span>Appointment Date</span>
            </dt>
            <dd className="text-right font-semibold text-foreground">
              {formatDhakaDateHeading(slotDate)}
            </dd>
          </div>
        ) : null}

        {payment.startAt && payment.endAt ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              <span>Appointment Time</span>
            </dt>
            <dd className="text-right font-semibold text-foreground">
              {formatSlotTimeRange({
                startAt: payment.startAt,
                endAt: payment.endAt,
              })}
            </dd>
          </div>
        ) : null}

        {payment.consultationMode ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              {payment.consultationMode === "Online" ? (
                <Video className="size-4 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-4 text-primary" aria-hidden="true" />
              )}
              <span>Mode</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {payment.consultationMode}
            </dd>
          </div>
        ) : null}

        {payment.paidAt ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Payment Timestamp</dt>
            <dd className="text-right font-medium text-foreground">
              {formatDate(payment.paidAt)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-baseline justify-between gap-3 border-t border-border/80 pt-3">
          <dt className="font-heading font-semibold text-foreground">
            Payment Amount ({payment.currency || "BDT"})
          </dt>
          <dd className="font-heading text-lg font-bold text-foreground">
            {formattedAmount}
          </dd>
        </div>
      </dl>

      {/* Actions */}
      <div className="space-y-3 border-t border-border/80 pt-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {requiresReconciliation ? (
            <Button asChild className="gap-2">
              <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
                <Headphones className="size-4" aria-hidden="true" />
                <span>Contact Payment Support</span>
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link
                href={ROUTE_HELPERS.patientAppointmentDetails(
                  payment.appointmentId
                )}
              >
                View Appointment Details
              </Link>
            </Button>
          )}

          <Button asChild variant="outline">
            <Link href={PATIENT_ROUTES.APPOINTMENTS}>View My Appointments</Link>
          </Button>

          {!requiresReconciliation && payment.paymentId ? (
            <>
              <InvoiceDownloadButton
                paymentId={payment.paymentId}
                invoiceNumber={payment.invoiceNumber}
                transactionId={payment.transactionId}
                isPaid={payment.paymentStatus === "Paid"}
              />

              <Button asChild variant="outline" className="gap-1.5">
                <Link
                  href={ROUTE_HELPERS.patientPaymentInvoice(payment.paymentId)}
                >
                  <FileText className="size-4" aria-hidden="true" />
                  <span>View Invoice</span>
                </Link>
              </Button>
            </>
          ) : null}

          <Button asChild variant="outline" className="gap-1.5">
            <Link href={PATIENT_ROUTES.PAYMENTS}>
              <ReceiptText className="size-4" aria-hidden="true" />
              <span>View Payment History</span>
            </Link>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs">
          <Link
            href={PUBLIC_ROUTES.DOCTORS}
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <Stethoscope className="size-3.5" aria-hidden="true" />
            <span>Find Another Specialist</span>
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
