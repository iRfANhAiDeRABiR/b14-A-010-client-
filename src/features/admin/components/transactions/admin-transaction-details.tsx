"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Download,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import {
  useAdminReceiptDownload,
  useAdminTransactionDetails,
} from "@/features/admin/hooks/use-admin-transactions";
import { getTransactionStatusBadgeConfig } from "@/features/admin/utils/admin-operations.utils";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import { formatCurrency, formatDate, formatTime } from "@/utils/format";

export interface AdminTransactionDetailsViewProps {
  transactionId: string;
}

export function AdminTransactionDetailsView({
  transactionId,
}: AdminTransactionDetailsViewProps) {
  const detailsQuery = useAdminTransactionDetails(transactionId);
  const { downloadingId, downloadReceipt } = useAdminReceiptDownload();

  const txn = detailsQuery.transaction;

  if (detailsQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (detailsQuery.isError || !txn) {
    return (
      <DashboardError
        title="Transaction record unavailable"
        message={
          detailsQuery.error?.message ||
          "The requested transaction record could not be found."
        }
        onRetry={() => void detailsQuery.refetch()}
        homeHref={ADMIN_ROUTES.TRANSACTIONS}
        homeLabel="Back to Transactions"
      />
    );
  }

  const statusCfg = getTransactionStatusBadgeConfig(txn.transactionStatus);
  const isVerifiedPaid =
    txn.paymentStatus === "Paid" && txn.transactionStatus === "Successful";
  const canDownloadReceipt = isVerifiedPaid && Boolean(txn.receiptAvailable);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Transaction Details"
        description="Read-only financial audit log validated strictly against server payment records."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`text-xs font-semibold ${statusCfg.className}`}
            >
              {statusCfg.label}
            </Badge>
            <PaymentStatusBadge
              paymentStatus={txn.paymentStatus}
              gatewayStatus={txn.gatewayOutcome}
              showGateway={Boolean(txn.gatewayOutcome)}
            />
            {txn.isDemoPreview ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canDownloadReceipt ? (
              <Button
                type="button"
                size="sm"
                disabled={downloadingId === txn.id}
                onClick={() =>
                  void downloadReceipt(
                    txn.id,
                    txn.invoiceNumber || txn.transactionId
                  )
                }
              >
                {downloadingId === txn.id ? (
                  <Loader2
                    className="mr-1.5 size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Download className="mr-1.5 size-4" aria-hidden="true" />
                )}
                Download Official Receipt
              </Button>
            ) : null}

            <Button asChild variant="outline" size="sm">
              <Link href={ADMIN_ROUTES.TRANSACTIONS}>
                <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
                Back to Transactions
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Transaction Identifiers & Payment Info */}
          <section
            aria-labelledby="txn-payment-info-heading"
            className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="txn-payment-info-heading"
              className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
            >
              <CreditCard className="size-4 text-primary" aria-hidden="true" />
              <span>Payment & Verification Record</span>
            </h2>

            <TransactionReference
              label="Transaction ID"
              value={txn.transactionId}
            />

            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Gateway Provider
                </dt>
                <dd className="font-medium text-foreground">{txn.gateway}</dd>
              </div>

              {txn.gatewayReference ? (
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Gateway Validation Ref
                  </dt>
                  <dd className="font-mono text-xs text-foreground">
                    {txn.gatewayReference}
                  </dd>
                </div>
              ) : null}

              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Booking Reference
                </dt>
                <dd className="font-mono font-semibold text-primary">
                  {txn.bookingReference}
                </dd>
              </div>

              {txn.paymentMethodCategory ? (
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Payment Method Category
                  </dt>
                  <dd className="font-medium text-foreground">
                    {txn.paymentMethodCategory}
                  </dd>
                </div>
              ) : null}

              {isVerifiedPaid ? (
                <>
                  <div className="space-y-1">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Verification Status
                    </dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="size-4" aria-hidden="true" />
                      {txn.verificationStatus || "Server Verified"}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Paid Timestamp (BST)
                    </dt>
                    <dd className="font-medium text-foreground">
                      {txn.paidAt
                        ? `${formatDate(txn.paidAt)} · ${formatTime(txn.paidAt)}`
                        : "—"}
                    </dd>
                  </div>
                </>
              ) : (
                <div className="space-y-1 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Attempt Outcome Note
                  </dt>
                  <dd className="rounded-lg border border-border/80 bg-muted/25 px-3 py-2 text-xs text-muted-foreground">
                    This transaction is not verified as collected revenue (
                    {txn.verificationStatus || txn.transactionStatus}). Official
                    payment receipts are only generated for verified Paid
                    transactions.
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Financial Breakdown */}
          <section
            aria-labelledby="txn-breakdown-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="txn-breakdown-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Authoritative Fee Breakdown
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              {typeof txn.consultationFee === "number" ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Consultation Fee</dt>
                  <dd className="font-medium tabular-nums">
                    {formatCurrency(txn.consultationFee, {
                      currency: txn.currency,
                    })}
                  </dd>
                </div>
              ) : null}
              {typeof txn.serviceFee === "number" ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Platform Fee</dt>
                  <dd className="font-medium tabular-nums">
                    {formatCurrency(txn.serviceFee, { currency: txn.currency })}
                  </dd>
                </div>
              ) : null}
              {typeof txn.discount === "number" && txn.discount > 0 ? (
                <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                  <dt>Discount</dt>
                  <dd className="font-medium tabular-nums">
                    -{formatCurrency(txn.discount, { currency: txn.currency })}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="font-semibold text-foreground">
                  Total Transaction Amount
                </dt>
                <dd className="font-heading text-lg font-bold text-foreground tabular-nums">
                  {formatCurrency(txn.amount, { currency: txn.currency })}
                </dd>
              </div>
            </dl>
          </section>

          {/* Payment Timeline */}
          <section
            aria-labelledby="txn-timeline-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="txn-timeline-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Financial Audit Timeline
            </h2>
            {txn.timeline.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                No payment audit events recorded.
              </p>
            ) : (
              <ol className="mt-4 space-y-3 border-l-2 border-primary/25 pl-4">
                {txn.timeline.map((event, idx) => (
                  <li key={`${event.type}-${idx}`} className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {event.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(event.timestamp)} ·{" "}
                      {formatTime(event.timestamp)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Related Appointment Summary */}
        <aside>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              <span>Related Appointment</span>
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Patient</dt>
                <dd className="font-medium text-foreground">
                  {txn.patient.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Doctor</dt>
                <dd className="font-medium text-foreground">
                  {txn.doctor.name}
                </dd>
                {txn.doctor.department ? (
                  <dd className="text-xs text-muted-foreground">
                    {txn.doctor.department}
                  </dd>
                ) : null}
              </div>
              {txn.appointmentStartAt ? (
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Scheduled Consultation
                  </dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(txn.appointmentStartAt)} ·{" "}
                    {formatTime(txn.appointmentStartAt)}
                  </dd>
                </div>
              ) : null}
              {txn.appointmentStatus ? (
                <div className="flex items-center justify-between pt-1">
                  <dt className="text-xs text-muted-foreground">
                    Booking Status
                  </dt>
                  <dd>
                    <StatusBadge status={txn.appointmentStatus} />
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-5">
              <Button asChild variant="outline" className="w-full">
                <Link href={ROUTE_HELPERS.adminBookingDetails(txn.appointmentId)}>
                  View Related Appointment
                </Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
