"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Ban,
  Banknote,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  DEFAULT_ADMIN_LIMIT,
  DEFAULT_ADMIN_PAGE,
} from "@/constants/admin";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AdminEmptyState } from "@/features/admin/components/shared/admin-empty-state";
import { AdminPagination } from "@/features/admin/components/shared/admin-pagination";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { AdminTransactionsFilters } from "@/features/admin/components/transactions/admin-transactions-filters";
import { AdminTransactionsTable } from "@/features/admin/components/transactions/admin-transactions-table";
import {
  useAdminReceiptDownload,
  useAdminTransactions,
} from "@/features/admin/hooks/use-admin-transactions";
import type {
  AdminTransactionDatePreset,
  AdminTransactionFilters,
  AdminTransactionSortOption,
  AdminTransactionStatus,
} from "@/features/admin/types/admin-operations.types";
import { resolveTransactionOrTicketDateBounds } from "@/features/admin/utils/admin-operations.utils";
import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";
import { formatCurrency } from "@/utils/format";

function parseTransactionStatus(
  raw: string | null
): AdminTransactionStatus | undefined {
  if (
    raw === "Successful" ||
    raw === "Pending" ||
    raw === "Failed" ||
    raw === "Cancelled" ||
    raw === "Refunded"
  ) {
    return raw;
  }
  return undefined;
}

function parseDatePreset(raw: string | null): AdminTransactionDatePreset {
  if (
    raw === "today" ||
    raw === "last7days" ||
    raw === "last30days" ||
    raw === "thisMonth" ||
    raw === "thisYear" ||
    raw === "custom"
  ) {
    return raw;
  }
  return "all";
}

function parseSort(raw: string | null): AdminTransactionSortOption {
  if (
    raw === "oldest" ||
    raw === "amount_desc" ||
    raw === "amount_asc"
  ) {
    return raw;
  }
  return "newest";
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function parseOptionalNonNegNumber(raw: string | null): number | undefined {
  if (!raw || !raw.trim()) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function AdminTransactions() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState<
    string | undefined
  >(undefined);

  React.useEffect(() => {
    const trimmed = searchInput.trim() || undefined;
    if (trimmed === debouncedSearch) {
      return;
    }
    const handle = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, ADMIN_SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [searchInput, debouncedSearch]);

  const datePreset = parseDatePreset(searchParams.get("datePreset"));
  const rawStart = searchParams.get("startDate") || undefined;
  const rawEnd = searchParams.get("endDate") || undefined;

  const dateBounds = React.useMemo(
    () =>
      resolveTransactionOrTicketDateBounds({
        preset: datePreset,
        startDate:
          rawStart && isValidDateString(rawStart) ? rawStart : undefined,
        endDate: rawEnd && isValidDateString(rawEnd) ? rawEnd : undefined,
      }),
    [datePreset, rawStart, rawEnd]
  );

  const filters: AdminTransactionFilters = React.useMemo(
    () => ({
      search: debouncedSearch,
      status: parseTransactionStatus(searchParams.get("status")),
      gateway: searchParams.get("gateway")?.trim() || undefined,
      minAmount: parseOptionalNonNegNumber(searchParams.get("minAmount")),
      maxAmount: parseOptionalNonNegNumber(searchParams.get("maxAmount")),
      datePreset,
      startDate: dateBounds.startDate,
      endDate: dateBounds.endDate,
      sort: parseSort(searchParams.get("sort")),
      page: parsePositiveInt(searchParams.get("page"), DEFAULT_ADMIN_PAGE),
      limit: parsePositiveInt(searchParams.get("limit"), DEFAULT_ADMIN_LIMIT),
    }),
    [debouncedSearch, searchParams, datePreset, dateBounds]
  );

  const updateUrlParams = React.useCallback(
    (patch: Partial<AdminTransactionFilters>, resetPage = true) => {
      const next: AdminTransactionFilters = {
        ...filters,
        ...patch,
        page: resetPage ? DEFAULT_ADMIN_PAGE : (patch.page ?? filters.page),
      };

      const params = new URLSearchParams();
      if (next.status) params.set("status", next.status);
      if (next.gateway) params.set("gateway", next.gateway);
      if (typeof next.minAmount === "number")
        params.set("minAmount", String(next.minAmount));
      if (typeof next.maxAmount === "number")
        params.set("maxAmount", String(next.maxAmount));
      if (next.datePreset !== "all") params.set("datePreset", next.datePreset);
      if (next.datePreset === "custom" && next.startDate && next.endDate) {
        params.set("startDate", next.startDate);
        params.set("endDate", next.endDate);
      }
      if (next.sort !== "newest") params.set("sort", next.sort);
      if (next.page > 1) params.set("page", String(next.page));
      if (next.limit !== DEFAULT_ADMIN_LIMIT)
        params.set("limit", String(next.limit));

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router]
  );

  const transactionsQuery = useAdminTransactions(filters);
  const { downloadingId, downloadReceipt } = useAdminReceiptDownload();

  const summary = transactionsQuery.summary;
  const currency = summary?.currency ?? "BDT";

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.status ||
      filters.gateway ||
      filters.minAmount !== undefined ||
      filters.maxAmount !== undefined ||
      filters.datePreset !== "all" ||
      filters.sort !== "newest"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch(undefined);
    router.replace(ADMIN_ROUTES.TRANSACTIONS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Transactions"
        description="Monitor consultation payments, transaction references, and verified platform revenue."
        badge={
          transactionsQuery.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
      />

      {/* Server-Provided Authoritative Financial Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <DashboardStatCard
          icon={Banknote}
          label="Verified Revenue"
          value={
            summary
              ? formatCurrency(summary.totalVerifiedRevenue, { currency })
              : "—"
          }
          description="Successful verified payments only"
          isLoading={transactionsQuery.isPending}
        />
        <DashboardStatCard
          icon={CheckCircle2}
          label="Successful"
          value={summary?.successfulCount ?? "—"}
          isLoading={transactionsQuery.isPending}
        />
        <DashboardStatCard
          icon={Clock3}
          label="Pending"
          value={summary?.pendingCount ?? "—"}
          isLoading={transactionsQuery.isPending}
        />
        <DashboardStatCard
          icon={XCircle}
          label="Failed"
          value={summary?.failedCount ?? "—"}
          isLoading={transactionsQuery.isPending}
        />
        <DashboardStatCard
          icon={Ban}
          label="Cancelled"
          value={summary?.cancelledCount ?? "—"}
          isLoading={transactionsQuery.isPending}
        />
      </div>

      <AdminTransactionsFilters
        searchInput={searchInput}
        status={filters.status}
        gateway={filters.gateway}
        minAmount={filters.minAmount}
        maxAmount={filters.maxAmount}
        datePreset={filters.datePreset}
        startDate={rawStart}
        endDate={rawEnd}
        sort={filters.sort}
        isFetching={transactionsQuery.isFetching}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchInput(val);
          if (filters.page > 1) {
            updateUrlParams({ page: 1 }, true);
          }
        }}
        onStatusChange={(status) => updateUrlParams({ status }, true)}
        onGatewayChange={(gateway) => updateUrlParams({ gateway }, true)}
        onApplyAmountRange={(minAmount, maxAmount) =>
          updateUrlParams({ minAmount, maxAmount }, true)
        }
        onDatePresetChange={(datePreset) =>
          updateUrlParams(
            { datePreset, startDate: undefined, endDate: undefined },
            true
          )
        }
        onApplyCustomRange={(startDate, endDate) =>
          updateUrlParams({ datePreset: "custom", startDate, endDate }, true)
        }
        onSortChange={(sort) => updateUrlParams({ sort }, true)}
        onRefresh={() => void transactionsQuery.refetch()}
        onResetFilters={handleResetFilters}
      />

      {transactionsQuery.isPending ? (
        <AdminTableSkeleton rows={6} columns={7} />
      ) : transactionsQuery.isError ? (
        <DashboardError
          title="Unable to load platform transactions"
          message={transactionsQuery.error.message}
          onRetry={() => void transactionsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : transactionsQuery.transactions.length === 0 ? (
        <AdminEmptyState
          title="No transactions match your current filters"
          description={
            hasActiveFilters
              ? "Try changing the amount bounds, date range, or payment status filter."
              : "No payment transactions have been recorded across CareSync yet."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <AdminTransactionsTable
            transactions={transactionsQuery.transactions}
            downloadingId={downloadingId}
            onDownloadReceipt={(txn) =>
              void downloadReceipt(txn.id, txn.invoiceNumber || txn.transactionId)
            }
          />
          <AdminPagination
            meta={transactionsQuery.meta}
            itemLabel="transactions"
            onPageChange={(page) => updateUrlParams({ page }, false)}
            onLimitChange={(limit) => updateUrlParams({ limit }, true)}
          />
        </div>
      )}
    </div>
  );
}
