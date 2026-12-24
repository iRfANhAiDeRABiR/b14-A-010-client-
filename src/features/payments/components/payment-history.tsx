"use client";

import * as React from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";
import { PaymentEmptyState } from "@/features/payments/components/payment-empty-state";
import { PaymentFilters } from "@/features/payments/components/payment-filters";
import { PaymentHistoryHeader } from "@/features/payments/components/payment-history-header";
import { PaymentHistorySkeleton } from "@/features/payments/components/payment-history-skeleton";
import { PaymentMobileCard } from "@/features/payments/components/payment-mobile-card";
import { PaymentStats } from "@/features/payments/components/payment-stats";
import { PaymentTable } from "@/features/payments/components/payment-table";
import { useDownloadReceipt } from "@/features/payments/hooks/use-download-receipt";
import { usePaymentHistory } from "@/features/payments/hooks/use-payment-history";
import { usePaymentSummary } from "@/features/payments/hooks/use-payment-summary";
import {
  DEFAULT_PAYMENT_LIMIT,
  DEFAULT_PAYMENT_PAGE,
  PAYMENT_PAGE_SIZE_OPTIONS,
} from "@/features/payments/schemas/payment-filter.schema";
import type {
  PatientPaymentFilters,
  PaymentListItem,
} from "@/features/payments/types/payment.types";

const INITIAL_FILTERS: PatientPaymentFilters = {
  datePreset: "all",
  sort: "newest",
  page: DEFAULT_PAYMENT_PAGE,
  limit: DEFAULT_PAYMENT_LIMIT,
};

export function PaymentHistory() {
  const [filters, setFilters] =
    React.useState<PatientPaymentFilters>(INITIAL_FILTERS);

  const {
    summary,
    isPending: isSummaryPending,
    isError: isSummaryError,
    refetch: refetchSummary,
    isDemoPreview: isSummaryDemo,
  } = usePaymentSummary();

  const {
    payments,
    meta,
    isPending: isHistoryPending,
    isFetching: isHistoryFetching,
    isError: isHistoryError,
    refetch: refetchHistory,
    isDemoPreview: isHistoryDemo,
  } = usePaymentHistory(filters);

  const { mutate: downloadReceipt, activePaymentId } = useDownloadReceipt();

  const handleFilterPatch = React.useCallback(
    (patch: Partial<PatientPaymentFilters>) => {
      setFilters((current) => ({
        ...current,
        ...patch,
      }));
    },
    []
  );

  const handleClearFilters = React.useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const handleDownloadReceipt = React.useCallback(
    (payment: PaymentListItem) => {
      downloadReceipt({
        paymentId: payment.id,
        invoiceNumber: payment.invoiceNumber,
        transactionId: payment.transactionId,
        isPaid: payment.paymentStatus === "Paid",
      });
    },
    [downloadReceipt]
  );

  const hasActiveFilters = Boolean(
    filters.search?.trim() ||
      filters.paymentStatus ||
      filters.gatewayStatus ||
      (filters.datePreset && filters.datePreset !== "all") ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.sort !== "newest"
  );

  const rangeStart =
    meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.total, meta.page * meta.limit);

  return (
    <div className="space-y-6">
      <PaymentHistoryHeader isDemoPreview={isSummaryDemo || isHistoryDemo} />

      <PaymentStats
        summary={summary}
        isLoading={isSummaryPending && !summary}
        isError={isSummaryError}
        onRetry={() => {
          void refetchSummary();
        }}
      />

      <section aria-label="Transaction history" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
            Transaction History
          </h2>
          {isHistoryFetching && payments.length > 0 ? (
            <span className="text-xs font-medium text-primary">
              Updating transactions...
            </span>
          ) : null}
        </div>

        <PaymentFilters
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          onSearchCommit={(search) =>
            handleFilterPatch({ search, page: DEFAULT_PAYMENT_PAGE })
          }
          onPaymentStatusChange={(paymentStatus) =>
            handleFilterPatch({ paymentStatus, page: DEFAULT_PAYMENT_PAGE })
          }
          onGatewayStatusChange={(gatewayStatus) =>
            handleFilterPatch({ gatewayStatus, page: DEFAULT_PAYMENT_PAGE })
          }
          onDateFilterChange={({ datePreset, dateFrom, dateTo }) =>
            handleFilterPatch({
              datePreset,
              dateFrom,
              dateTo,
              page: DEFAULT_PAYMENT_PAGE,
            })
          }
          onSortChange={(sort) =>
            handleFilterPatch({ sort, page: DEFAULT_PAYMENT_PAGE })
          }
          onClearFilters={handleClearFilters}
        />

        {isHistoryError ? (
          <DashboardError
            title="Unable to load transaction history"
            message="We could not retrieve your payment records right now. Please retry."
            onRetry={() => {
              void refetchHistory();
            }}
          />
        ) : isHistoryPending && payments.length === 0 ? (
          <PaymentHistorySkeleton includeSummary={false} />
        ) : payments.length === 0 ? (
          <PaymentEmptyState
            hasFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
          />
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {meta.total}
              </span>{" "}
              {meta.total === 1 ? "transaction" : "transactions"}
            </p>

            <PaymentTable
              payments={payments}
              activeDownloadingId={activePaymentId}
              onDownloadReceipt={handleDownloadReceipt}
            />

            <div className="grid grid-cols-1 gap-4 lg:hidden">
              {payments.map((payment) => (
                <PaymentMobileCard
                  key={payment.id}
                  payment={payment}
                  isDownloading={activePaymentId === payment.id}
                  onDownloadReceipt={handleDownloadReceipt}
                />
              ))}
            </div>

            <DoctorPagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              totalPages={meta.totalPages}
              isUpdating={isHistoryFetching}
              pageSizeOptions={PAYMENT_PAGE_SIZE_OPTIONS}
              defaultPageSize={DEFAULT_PAYMENT_LIMIT}
              entityLabel="Transactions"
              onPageChange={(nextPage) => handleFilterPatch({ page: nextPage })}
              onLimitChange={(nextLimit) =>
                handleFilterPatch({
                  limit: nextLimit,
                  page: DEFAULT_PAYMENT_PAGE,
                })
              }
            />
          </div>
        )}
      </section>

      {/* Support Footer Panel (Never includes sensitive transaction IDs in public link) */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="font-heading text-sm font-semibold text-foreground sm:text-base">
            Need help with a payment?
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            If you have a question about a transaction or receipt, contact our
            support team with your transaction reference.
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5">
          <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
            <Headphones className="size-4 text-primary" aria-hidden="true" />
            <span>Contact Payment Support</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
