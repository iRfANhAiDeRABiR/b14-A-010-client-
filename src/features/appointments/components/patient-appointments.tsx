"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Radio, Search } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";
import { AppointmentCard } from "@/features/appointments/components/appointment-card";
import { AppointmentEmptyState } from "@/features/appointments/components/appointment-empty-state";
import { AppointmentFilters } from "@/features/appointments/components/appointment-filters";
import { AppointmentTable } from "@/features/appointments/components/appointment-table";
import { AppointmentTabs } from "@/features/appointments/components/appointment-tabs";
import { CancelAppointmentDialog } from "@/features/appointments/components/cancel-appointment-dialog";
import { useAppointmentMeeting } from "@/features/appointments/hooks/use-appointment-meeting";
import { usePatientAppointments } from "@/features/appointments/hooks/use-patient-appointments";
import type {
  AppointmentRecord,
  PatientAppointmentFilters,
} from "@/features/appointments/types/appointment.types";
import {
  DEFAULT_APPOINTMENT_LIMIT,
  DEFAULT_APPOINTMENT_PAGE,
  hasActiveAppointmentFilters,
  parseAppointmentFiltersFromSearchParams,
  serializeAppointmentFiltersToQueryString,
} from "@/features/appointments/utils/appointment-filters.utils";

const DEFAULT_FILTERS: PatientAppointmentFilters = {
  group: "all",
  sort: "upcoming",
  page: DEFAULT_APPOINTMENT_PAGE,
  limit: DEFAULT_APPOINTMENT_LIMIT,
};

export function PatientAppointments() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = React.useMemo(
    () => parseAppointmentFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const [searchDraft, setSearchDraft] = React.useState<string | null>(null);
  const [appointmentToCancel, setAppointmentToCancel] =
    React.useState<AppointmentRecord | null>(null);

  const {
    appointments,
    meta,
    counts,
    isPending,
    isFetching,
    isError,
    refetch,
    isDemoPreview,
  } = usePatientAppointments({
    filters,
    enableLivePolling: true,
  });

  const {
    mutate: openMeeting,
    isPending: isOpeningMeeting,
    variables: joiningAppointmentId,
  } = useAppointmentMeeting();

  const updateUrlFilters = React.useCallback(
    (patch: Partial<PatientAppointmentFilters>) => {
      const next: PatientAppointmentFilters = {
        ...filters,
        ...patch,
      };
      const query = serializeAppointmentFiltersToQueryString(next);
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [filters, pathname, router]
  );

  // Debounce free-text search updates cleanly without synchronous effect state writes
  React.useEffect(() => {
    if (searchDraft === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      const normalized = searchDraft.trim() || undefined;
      if (normalized !== filters.search) {
        updateUrlFilters({
          search: normalized,
          page: DEFAULT_APPOINTMENT_PAGE,
        });
      }
      setSearchDraft(null);
    }, 320);

    return () => {
      window.clearTimeout(timer);
    };
  }, [filters.search, searchDraft, updateUrlFilters]);

  const handleResetFilters = () => {
    setSearchDraft(null);
    const query = serializeAppointmentFiltersToQueryString(DEFAULT_FILTERS);
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const displayedSearch = searchDraft ?? filters.search ?? "";
  const activeFilters = hasActiveAppointmentFilters(filters);
  const joiningId = isOpeningMeeting ? (joiningAppointmentId ?? null) : null;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Appointments"
        description="Track consultation statuses, complete pending payments, join online visits, and manage prescriptions."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            {isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-warning"
              >
                Development Preview Data
              </Badge>
            ) : null}
            <Badge
              variant="outline"
              className="gap-1.5 border-primary/25 bg-accent/60 text-primary"
            >
              <Radio
                className={`size-3 ${isFetching ? "animate-pulse" : ""}`}
                aria-hidden="true"
              />
              <span>Live status sync (8s polling)</span>
            </Badge>
          </div>
        }
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Search className="size-4" aria-hidden="true" />
              <span>Book Consultation</span>
            </Link>
          </Button>
        }
      />

      <AppointmentTabs
        value={filters.group}
        counts={counts}
        onChange={(group) =>
          updateUrlFilters({ group, page: DEFAULT_APPOINTMENT_PAGE })
        }
      />

      <AppointmentFilters
        filters={filters}
        searchValue={displayedSearch}
        hasActiveFilters={activeFilters || Boolean(searchDraft)}
        onSearchChange={(value) => setSearchDraft(value)}
        onStatusChange={(status) =>
          updateUrlFilters({ status, page: DEFAULT_APPOINTMENT_PAGE })
        }
        onPaymentStatusChange={(paymentStatus) =>
          updateUrlFilters({ paymentStatus, page: DEFAULT_APPOINTMENT_PAGE })
        }
        onModeChange={(mode) =>
          updateUrlFilters({ mode, page: DEFAULT_APPOINTMENT_PAGE })
        }
        onSortChange={(sort) =>
          updateUrlFilters({ sort, page: DEFAULT_APPOINTMENT_PAGE })
        }
        onDateRangeChange={({ dateFrom, dateTo }) =>
          updateUrlFilters({
            dateFrom,
            dateTo,
            page: DEFAULT_APPOINTMENT_PAGE,
          })
        }
        onResetFilters={handleResetFilters}
      />

      {isError ? (
        <DashboardError
          title="Unable to load appointments"
          message="We couldn't fetch your appointments from CareSync right now. Please try again."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : isPending && appointments.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Loading appointments"
          className="space-y-3"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <AppointmentEmptyState
          hasFilters={activeFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <p>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {appointments.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">{meta.total}</span>{" "}
              {meta.total === 1 ? "appointment" : "appointments"}
            </p>
            {isFetching ? (
              <span className="text-primary">Refreshing status...</span>
            ) : null}
          </div>

          {/* Desktop Table */}
          <AppointmentTable
            appointments={appointments}
            joiningAppointmentId={joiningId}
            onJoinConsultation={(appointmentId) => openMeeting(appointmentId)}
            onRequestCancel={(appointment) => setAppointmentToCancel(appointment)}
            onRequestReview={(appointment) => {
              router.push(
                `${ROUTE_HELPERS.patientAppointmentDetails(appointment.id)}#review`
              );
            }}
          />

          {/* Mobile & Tablet Card Stack */}
          <div className="grid grid-cols-1 gap-4 lg:hidden">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                isJoining={joiningId === appointment.id}
                onJoinConsultation={(appointmentId) =>
                  openMeeting(appointmentId)
                }
                onRequestCancel={(item) => setAppointmentToCancel(item)}
                onRequestReview={(item) => {
                  router.push(
                    `${ROUTE_HELPERS.patientAppointmentDetails(item.id)}#review`
                  );
                }}
              />
            ))}
          </div>

          {meta.totalPages > 1 ? (
            <DoctorPagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              totalPages={meta.totalPages}
              isUpdating={isFetching}
              onPageChange={(nextPage) => updateUrlFilters({ page: nextPage })}
              onLimitChange={(nextLimit) =>
                updateUrlFilters({
                  limit: nextLimit,
                  page: DEFAULT_APPOINTMENT_PAGE,
                })
              }
            />
          ) : null}
        </div>
      )}

      <CancelAppointmentDialog
        appointment={appointmentToCancel}
        open={Boolean(appointmentToCancel)}
        onOpenChange={(open) => {
          if (!open) {
            setAppointmentToCancel(null);
          }
        }}
      />
    </div>
  );
}
