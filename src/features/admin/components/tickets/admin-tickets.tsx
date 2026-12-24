"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, CircleDot, Clock3, LifeBuoy } from "lucide-react";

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
import { AdminTicketsFilters } from "@/features/admin/components/tickets/admin-tickets-filters";
import { AdminTicketsTable } from "@/features/admin/components/tickets/admin-tickets-table";
import {
  UpdateTicketStatusDialog,
  type TicketStatusTransitionTarget,
} from "@/features/admin/components/tickets/update-ticket-status-dialog";
import { useAdminTickets } from "@/features/admin/hooks/use-admin-tickets";
import type {
  AdminSupportTicketFilters,
  AdminTicketCanonicalStatus,
  AdminTicketDatePreset,
  AdminTicketSortOption,
} from "@/features/admin/types/admin-operations.types";
import { resolveTransactionOrTicketDateBounds } from "@/features/admin/utils/admin-operations.utils";
import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";

function parseTicketStatus(
  raw: string | null
): AdminTicketCanonicalStatus | undefined {
  if (raw === "open" || raw === "in-progress" || raw === "resolved") {
    return raw;
  }
  return undefined;
}

function parseDatePreset(raw: string | null): AdminTicketDatePreset {
  if (
    raw === "today" ||
    raw === "last7days" ||
    raw === "last30days" ||
    raw === "custom"
  ) {
    return raw;
  }
  return "all";
}

function parseSort(raw: string | null): AdminTicketSortOption {
  if (raw === "oldest" || raw === "updated_desc") {
    return raw;
  }
  return "newest";
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export function AdminTickets() {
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

  const filters: AdminSupportTicketFilters = React.useMemo(
    () => ({
      search: debouncedSearch,
      status: parseTicketStatus(searchParams.get("status")),
      datePreset,
      startDate: dateBounds.startDate,
      endDate: dateBounds.endDate,
      sort: parseSort(searchParams.get("sort")),
      page: parsePositiveInt(searchParams.get("page"), DEFAULT_ADMIN_PAGE),
      limit: parsePositiveInt(searchParams.get("limit"), DEFAULT_ADMIN_LIMIT),
    }),
    [debouncedSearch, searchParams, datePreset, dateBounds]
  );

  const [transitionTarget, setTransitionTarget] =
    React.useState<TicketStatusTransitionTarget | null>(null);

  const updateUrlParams = React.useCallback(
    (patch: Partial<AdminSupportTicketFilters>, resetPage = true) => {
      const next: AdminSupportTicketFilters = {
        ...filters,
        ...patch,
        page: resetPage ? DEFAULT_ADMIN_PAGE : (patch.page ?? filters.page),
      };

      const params = new URLSearchParams();
      if (next.status) params.set("status", next.status);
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

  const ticketsQuery = useAdminTickets(filters);
  const summary = ticketsQuery.summary;

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.status ||
      filters.datePreset !== "all" ||
      filters.sort !== "newest"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch(undefined);
    router.replace(ADMIN_ROUTES.TICKETS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Support Tickets"
        description="Review contact requests, manage incoming questions, and track support resolution."
        badge={
          ticketsQuery.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
      />

      {/* Server-Aggregated Support Ticket KPIs */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <DashboardStatCard
          icon={LifeBuoy}
          label="Total Tickets"
          value={summary?.total ?? ticketsQuery.meta?.total ?? "—"}
          description="All received contact requests"
          isLoading={ticketsQuery.isPending}
        />
        <DashboardStatCard
          icon={CircleDot}
          label="Open Tickets"
          value={summary?.open ?? "—"}
          description="Awaiting initial triage"
          isLoading={ticketsQuery.isPending}
        />
        <DashboardStatCard
          icon={Clock3}
          label="In Progress"
          value={summary?.inProgress ?? "—"}
          description="Currently under review"
          isLoading={ticketsQuery.isPending}
        />
        <DashboardStatCard
          icon={CheckCircle2}
          label="Resolved"
          value={summary?.resolved ?? "—"}
          description="Completed support inquiries"
          isLoading={ticketsQuery.isPending}
        />
      </div>

      <AdminTicketsFilters
        searchInput={searchInput}
        status={filters.status}
        datePreset={filters.datePreset}
        startDate={rawStart}
        endDate={rawEnd}
        sort={filters.sort}
        isFetching={ticketsQuery.isFetching}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchInput(val);
          if (filters.page > 1) {
            updateUrlParams({ page: 1 }, true);
          }
        }}
        onStatusChange={(status) => updateUrlParams({ status }, true)}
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
        onRefresh={() => void ticketsQuery.refetch()}
        onResetFilters={handleResetFilters}
      />

      {ticketsQuery.isPending ? (
        <AdminTableSkeleton rows={5} columns={5} />
      ) : ticketsQuery.isError ? (
        <DashboardError
          title="Unable to load support tickets"
          message={ticketsQuery.error.message}
          onRetry={() => void ticketsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : ticketsQuery.tickets.length === 0 ? (
        <AdminEmptyState
          title="No support tickets require your attention"
          description={
            hasActiveFilters
              ? "Try broadening your search keywords or resetting the status/date filters."
              : "No support inquiries have been submitted yet."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <AdminTicketsTable
            tickets={ticketsQuery.tickets}
            onSelectTransition={(ticket, nextStatus) =>
              setTransitionTarget({ ticket, nextStatus })
            }
          />
          <AdminPagination
            meta={ticketsQuery.meta}
            itemLabel="support tickets"
            onPageChange={(page) => updateUrlParams({ page }, false)}
            onLimitChange={(limit) => updateUrlParams({ limit }, true)}
          />
        </div>
      )}

      <UpdateTicketStatusDialog
        target={transitionTarget}
        onClose={() => setTransitionTarget(null)}
      />
    </div>
  );
}
