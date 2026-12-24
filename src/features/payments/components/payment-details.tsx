"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Download,
  FileSearch,
  FileText,
  Headphones,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { PATIENT_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import { useDownloadReceipt } from "@/features/payments/hooks/use-download-receipt";
import { usePaymentDetails } from "@/features/payments/hooks/use-payment-details";
import { getPaymentTransactionActions } from "@/features/payments/utils/invoice.utils";
import {
  formatBdtAmount,
  getPaymentDisplayTimestamp,
  sanitizePaymentMethodLabel,
} from "@/features/payments/utils/payment-format.utils";
import { formatDate } from "@/utils";

export interface PaymentDetailsProps {
  paymentId: string;
}

export function PaymentDetails({ paymentId }: PaymentDetailsProps) {
  const {
    payment,
    isPending,
    isError,
    isNotFound,
    isForbidden,
    refetch,
    isDemoPreview,
  } = usePaymentDetails(paymentId);

  const { mutate: downloadReceipt, activePaymentId } = useDownloadReceipt();

  if (isPending && !payment) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading transaction details"
        className="space-y-6"
      >
        <Skeleton className="h-9 w-48 rounded-lg" />
        <Skeleton className="h-44 rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
          <FileSearch className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Transaction Record Not Found
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We could not find a transaction matching that identifier. Return to your
          payment history to inspect your verified records.
        </p>
        <Button asChild size="sm">
          <Link href={PATIENT_ROUTES.PAYMENTS}>Back to Payment History</Link>
        </Button>
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-destructive-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-destructive-subtle text-destructive">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Access Restricted
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You can only view transaction records and invoices belonging to your own
          CareSync patient account.
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.PAYMENTS}>Return to Payment History</Link>
        </Button>
      </div>
    );
  }

  if (isError || !payment) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={PATIENT_ROUTES.PAYMENTS}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Payment History</span>
          </Link>
        </Button>
        <DashboardError
          title="Unable to load transaction details"
          message="We could not retrieve this transaction from CareSync right now. Please retry."
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const actions = getPaymentTransactionActions(payment);
  const displayTime = getPaymentDisplayTimestamp(payment);
  const slotDate = payment.startAt ? getSlotDateInDhaka(payment.startAt) : null;
  const isDownloading = activePaymentId === payment.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={PATIENT_ROUTES.PAYMENTS}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Payment History</span>
          </Link>
        </Button>

        {isDemoPreview || payment.isDemoPreview ? (
          <Badge
            variant="outline"
            className="border-warning-border bg-warning-subtle text-warning"
          >
            Development Preview Data
          </Badge>
        ) : null}
      </div>

      {/* Header Summary Card */}
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                Payment Details
              </h1>
              <PaymentStatusBadge
                paymentStatus={payment.paymentStatus}
                gatewayStatus={payment.gatewayStatus}
              />
            </div>

            <p className="font-heading text-2xl font-bold text-foreground tabular-nums">
              {formatBdtAmount(payment.amount, payment.currency)}
            </p>
          </div>

          <TransactionReference
            label="Transaction Reference"
            value={payment.transactionId}
            copiedToastMessage="Transaction ID copied."
            className="sm:min-w-72"
          />
        </div>

        {payment.failureMessage && !actions.isPaid ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-destructive-border bg-destructive-subtle/40 px-4 py-3 text-sm text-destructive"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{payment.failureMessage}</span>
          </div>
        ) : null}

        {actions.receiptPreparing ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-subtle/50 px-4 py-3 text-sm text-info"
          >
            <p className="font-medium text-foreground">
              Your payment is verified. Your PDF receipt is currently being
              prepared.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                void refetch();
              }}
              className="gap-1.5"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Check Again</span>
            </Button>
          </div>
        ) : null}

        <Separator />

        <div className="flex flex-wrap items-center gap-2.5">
          {actions.canViewInvoice ? (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={ROUTE_HELPERS.patientPaymentInvoice(payment.id)}>
                <FileText className="size-4" aria-hidden="true" />
                <span>View Invoice</span>
              </Link>
            </Button>
          ) : null}

          {actions.canDownloadReceipt ? (
            <Button
              type="button"
              size="sm"
              disabled={isDownloading}
              onClick={() =>
                downloadReceipt({
                  paymentId: payment.id,
                  invoiceNumber: payment.invoiceNumber,
                  transactionId: payment.transactionId,
                  isPaid: true,
                })
              }
              aria-label={`Download receipt for transaction ${payment.transactionId}`}
              className="gap-1.5"
            >
              {isDownloading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              <span>
                {isDownloading ? "Downloading PDF..." : "Download PDF Receipt"}
              </span>
            </Button>
          ) : null}

          {actions.canCompletePayment ||
          actions.canRetryPayment ||
          actions.canResumePayment ? (
            <Button asChild size="sm" className="gap-1.5">
              <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
                <CreditCard className="size-4" aria-hidden="true" />
                <span>
                  {actions.canRetryPayment
                    ? "Retry Payment"
                    : actions.canResumePayment
                      ? "Resume Payment"
                      : "Complete Payment"}
                </span>
              </Link>
            </Button>
          ) : null}

          {actions.canCheckPaymentStatus ? (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link
                href={ROUTE_HELPERS.paymentResult(
                  "success",
                  payment.paymentReference || payment.id
                )}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                <span>Check Payment Status</span>
              </Link>
            </Button>
          ) : null}

          {actions.canBookAnother ? (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={ROUTE_HELPERS.bookDoctor(payment.doctor.id)}>
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>Book Another Appointment</span>
              </Link>
            </Button>
          ) : null}

          {actions.canViewAppointment ? (
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link
                href={ROUTE_HELPERS.patientAppointmentDetails(
                  payment.appointmentId
                )}
              >
                <CalendarDays className="size-4" aria-hidden="true" />
                <span>View Appointment</span>
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Payment Info & Appointment Info Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Payment Information
          </h2>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-semibold text-foreground tabular-nums">
                {formatBdtAmount(payment.amount, payment.currency)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Currency</dt>
              <dd className="font-medium text-foreground">
                {payment.currency || "BDT"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Payment Method</dt>
              <dd className="text-right font-medium text-foreground">
                {sanitizePaymentMethodLabel(payment.paymentMethod)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{displayTime.label}</dt>
              <dd className="font-medium text-foreground">
                {formatDate(displayTime.isoString)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Payment Status</dt>
              <dd className="font-semibold text-foreground">
                {payment.paymentStatus}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Gateway Outcome</dt>
              <dd className="font-medium text-foreground">
                {payment.gatewayStatus}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Appointment Information
          </h2>

          <TransactionReference
            label="Appointment Reference"
            value={payment.appointmentReference}
            copiedToastMessage="Appointment reference copied."
          />

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Doctor</dt>
              <dd className="text-right font-semibold text-foreground">
                {payment.doctor.name}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Department</dt>
              <dd className="text-right font-medium text-foreground">
                {payment.doctor.department}
              </dd>
            </div>
            {payment.consultationMode ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Consultation Mode</dt>
                <dd className="font-medium text-foreground">
                  {payment.consultationMode}
                </dd>
              </div>
            ) : null}
            {slotDate ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Appointment Date</dt>
                <dd className="text-right font-medium text-foreground">
                  {formatDhakaDateHeading(slotDate)}
                </dd>
              </div>
            ) : null}
            {payment.startAt && payment.endAt ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Appointment Time</dt>
                <dd className="text-right font-medium text-foreground">
                  {formatSlotTimeRange({
                    startAt: payment.startAt,
                    endAt: payment.endAt,
                  })}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      </div>

      {/* Invoice Summary Card */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Invoice Information
          </h2>

          {actions.canViewInvoice ? (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={ROUTE_HELPERS.patientPaymentInvoice(payment.id)}>
                <FileText className="size-4" aria-hidden="true" />
                <span>Open Printable Invoice</span>
              </Link>
            </Button>
          ) : null}
        </div>

        {actions.isPaid && payment.invoiceNumber ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TransactionReference
              label="Invoice Number"
              value={payment.invoiceNumber}
              copiedToastMessage="Invoice number copied."
            />

            <dl className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Issue Date</dt>
                <dd className="font-medium text-foreground">
                  {formatDate(payment.issuedAt ?? payment.paidAt ?? payment.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Consultation Fee</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {formatBdtAmount(
                    payment.consultationFee ?? payment.amount,
                    payment.currency
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-2">
                <dt className="font-semibold text-foreground">Total Paid</dt>
                <dd className="font-heading font-bold text-foreground tabular-nums">
                  {formatBdtAmount(
                    payment.totalPaid ?? payment.amount,
                    payment.currency
                  )}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {actions.isPaid
              ? "Official invoice details are generated automatically once receipt processing finishes."
              : "Consultation invoices and paid PDF receipts are issued strictly after verified payment confirmation."}
          </p>
        )}

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            Have a question about this transaction or need billing support?
          </span>
          <Button asChild size="sm" variant="ghost" className="gap-1.5 text-primary">
            <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
              <Headphones className="size-4" aria-hidden="true" />
              <span>Contact Payment Support</span>
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
