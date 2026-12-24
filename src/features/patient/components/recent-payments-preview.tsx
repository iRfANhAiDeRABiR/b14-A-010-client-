"use client";

import Link from "next/link";
import { ArrowRight, Download, Loader2, ReceiptText } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PATIENT_ROUTES,
  PUBLIC_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";
import { formatDhakaShortDate } from "@/features/appointments/utils/availability.utils";
import { useDownloadReceipt } from "@/features/payments/hooks/use-download-receipt";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import { getPaymentTransactionActions } from "@/features/payments/utils/invoice.utils";
import {
  formatBdtAmount,
  getPaymentDisplayTimestamp,
} from "@/features/payments/utils/payment-format.utils";
import { formatDate } from "@/utils";

export interface RecentPaymentsPreviewProps {
  payments: PaymentListItem[];
  isLoading: boolean;
  isError: boolean;
}

export function RecentPaymentsPreview({
  payments,
  isLoading,
  isError,
}: RecentPaymentsPreviewProps) {
  const { mutate: downloadReceipt, activePaymentId } = useDownloadReceipt();

  return (
    <DashboardSection
      title="Recent Payments"
      description="Latest verified transactions and downloadable consultation receipts."
      action={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={PATIENT_ROUTES.PAYMENTS}>
            <span>View All Payments</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : isError || payments.length === 0 ? (
        <DashboardEmptyState
          icon={ReceiptText}
          title={
            isError
              ? "Recent payments unavailable"
              : "No payment records yet"
          }
          description={
            isError
              ? "Open Payment History to retry retrieving your transaction records."
              : "Your consultation payments and downloadable PDF invoices will appear here once booked."
          }
          action={
            <Button asChild size="sm" variant="outline">
              <Link href={isError ? PATIENT_ROUTES.PAYMENTS : PUBLIC_ROUTES.DOCTORS}>
                {isError ? "Open Payment History" : "Find a Specialist"}
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {payments.slice(0, 3).map((item) => {
            const actions = getPaymentTransactionActions(item);
            const displayTime = getPaymentDisplayTimestamp(item);
            const dateText = displayTime.dhakaDate
              ? formatDhakaShortDate(displayTime.dhakaDate)
              : formatDate(displayTime.isoString);
            const isDownloading = activePaymentId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={ROUTE_HELPERS.patientPaymentDetails(item.id)}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {item.doctor.name}
                    </Link>
                    <StatusBadge status={item.paymentStatus} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono">{item.transactionId}</span> ·{" "}
                    {dateText}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-heading text-sm font-bold text-foreground tabular-nums">
                    {formatBdtAmount(item.amount, item.currency)}
                  </span>

                  {actions.canDownloadReceipt ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isDownloading}
                      onClick={() =>
                        downloadReceipt({
                          paymentId: item.id,
                          invoiceNumber: item.invoiceNumber,
                          transactionId: item.transactionId,
                          isPaid: true,
                        })
                      }
                      aria-label={`Download receipt for transaction ${item.transactionId}`}
                      className="h-8 gap-1.5 px-2.5 text-xs"
                    >
                      {isDownloading ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="size-3.5" aria-hidden="true" />
                      )}
                      <span>{isDownloading ? "..." : "Receipt"}</span>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="h-8 px-2.5 text-xs"
                    >
                      <Link href={ROUTE_HELPERS.patientPaymentDetails(item.id)}>
                        Details
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardSection>
  );
}
