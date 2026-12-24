"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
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
import { AdminAppointmentsFilters } from "@/features/admin/components/bookings/admin-appointments-filters";
import { AdminAppointmentsTable } from "@/features/admin/components/bookings/admin-appointments-table";
import { AdminEmptyState } from "@/features/admin/components/shared/admin-empty-state";
import { AdminPagination } from "@/features/admin/components/shared/admin-pagination";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { useAdminAppointments } from "@/features/admin/hooks/use-admin-appointments";
import { useAdminDepartments } from "@/features/admin/hooks/use-admin-departments";
import type {
  AdminAppointmentFilters,
  AdminBookingDatePreset,
  AdminBookingSortOption,
} from "@/features/admin/types/admin-operations.types";
import { resolveTransactionOrTicketDateBounds } from "@/features/admin/utils/admin-operations.utils";
import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";
import type { AppointmentStatus, ConsultationMode, PaymentStatus } from "@/types";

function parseStatus(raw: string | null): AppointmentStatus | undefined {
  if (
    raw === "Pending" ||
    raw === "Confirmed" ||
    raw === "Completed" ||
    raw === "Cancelled"
  ) {
    return raw;
  }
  return undefined;
}

function parsePaymentStatus(raw: string | null): PaymentStatus | undefined {
  if (raw === "Paid" || raw === "Unpaid") {
    return raw;
  }
  return undefined;
}

function parseConsultationType(raw: string | null): ConsultationMode | undefined {
  if (raw === "Online" || raw === "In-Person") {
    return raw;
  }
  return undefined;
}

function parseDatePreset(raw: string | null): AdminBookingDatePreset {
  if (
    raw === "today" ||
    raw === "upcoming" ||
    raw === "previous" ||
    raw === "custom"
  ) {
    return raw;
  }
  return "all";
}

function parseSort(raw: string | null): AdminBookingSortOption {
  if (
    raw === "oldest" ||
    raw === "date_asc" ||
    raw === "date_desc" ||
    raw === "fee_desc" ||
    raw === "fee_asc"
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

export function AdminAppointments() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Keep potentially sensitive patient search input out of URL query strings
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

  const filters: AdminAppointmentFilters = React.useMemo(
    () => ({
      search: debouncedSearch,
      status: parseStatus(searchParams.get("status")),
      paymentStatus: parsePaymentStatus(searchParams.get("paymentStatus")),
      department: searchParams.get("department")?.trim() || undefined,
      consultationType: parseConsultationType(
        searchParams.get("consultationType")
      ),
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
    (patch: Partial<AdminAppointmentFilters>, resetPage = true) => {
      const next: AdminAppointmentFilters = {
        ...filters,
        ...patch,
        page: resetPage ? DEFAULT_ADMIN_PAGE : (patch.page ?? filters.page),
      };

      const params = new URLSearchParams();
      if (next.status) params.set("status", next.status);
      if (next.paymentStatus) params.set("paymentStatus", next.paymentStatus);
      if (next.department?.trim())
        params.set("department", next.department.trim());
      if (next.consultationType)
        params.set("consultationType", next.consultationType);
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

  const appointmentsQuery = useAdminAppointments(filters);
  const departmentsQuery = useAdminDepartments({
    status: "all",
    sort: "name_asc",
  });

  const summary = appointmentsQuery.summary;
  const totalMatching = appointmentsQuery.meta?.total ?? summary?.total ?? 0;

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.status ||
      filters.paymentStatus ||
      filters.department ||
      filters.consultationType ||
      filters.datePreset !== "all" ||
      filters.sort !== "newest"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch(undefined);
    router.replace(ADMIN_ROUTES.BOOKINGS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="All Appointments"
        description="Monitor appointments across healthcare professionals, patients, and medical departments."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full text-xs">
              {totalMatching} Matching Bookings
            </Badge>
            {appointmentsQuery.isDemoPreview ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
        }
      />

      {/* Server-Aggregated Appointment Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <DashboardStatCard
          icon={CalendarDays}
          label="Total"
          value={summary?.total ?? "—"}
          isLoading={appointmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={Clock3}
          label="Pending"
          value={summary?.pending ?? "—"}
          isLoading={appointmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={CalendarCheck}
          label="Confirmed"
          value={summary?.confirmed ?? "—"}
          isLoading={appointmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={CheckCircle2}
          label="Completed"
          value={summary?.completed ?? "—"}
          isLoading={appointmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={XCircle}
          label="Cancelled"
          value={summary?.cancelled ?? "—"}
          isLoading={appointmentsQuery.isPending}
        />
      </div>

      <AdminAppointmentsFilters
        searchInput={searchInput}
        status={filters.status}
        paymentStatus={filters.paymentStatus}
        department={filters.department}
        consultationType={filters.consultationType}
        datePreset={filters.datePreset}
        startDate={rawStart}
        endDate={rawEnd}
        sort={filters.sort}
        departments={departmentsQuery.departments}
        isFetching={appointmentsQuery.isFetching}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchInput(val);
          if (filters.page > 1) {
            updateUrlParams({ page: 1 }, true);
          }
        }}
        onStatusChange={(status) => updateUrlParams({ status }, true)}
        onPaymentStatusChange={(paymentStatus) =>
          updateUrlParams({ paymentStatus }, true)
        }
        onDepartmentChange={(department) =>
          updateUrlParams({ department }, true)
        }
        onConsultationTypeChange={(consultationType) =>
          updateUrlParams({ consultationType }, true)
        }
        onDatePresetChange={(datePreset) =>
          updateUrlParams({ datePreset, startDate: undefined, endDate: undefined }, true)
        }
        onApplyCustomRange={(startDate, endDate) =>
          updateUrlParams({ datePreset: "custom", startDate, endDate }, true)
        }
        onSortChange={(sort) => updateUrlParams({ sort }, true)}
        onRefresh={() => void appointmentsQuery.refetch()}
        onResetFilters={handleResetFilters}
      />

      {appointmentsQuery.isPending ? (
        <AdminTableSkeleton rows={6} columns={7} />
      ) : appointmentsQuery.isError ? (
        <DashboardError
          title="Unable to load platform appointments"
          message={appointmentsQuery.error.message}
          onRetry={() => void appointmentsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : appointmentsQuery.appointments.length === 0 ? (
        <AdminEmptyState
          title="No appointments match your current filters"
          description={
            hasActiveFilters
              ? "Try adjusting your search or clearing the active status, department, or date filters."
              : "No appointments have been booked across CareSync yet."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <AdminAppointmentsTable appointments={appointmentsQuery.appointments} />
          <AdminPagination
            meta={appointmentsQuery.meta}
            itemLabel="appointments"
            onPageChange={(page) => updateUrlParams({ page }, false)}
            onLimitChange={(limit) => updateUrlParams({ limit }, true)}
          />
        </div>
      )}
    </div>
  );
}
