"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QUEUE_PAGE_SIZE_OPTIONS } from "@/constants/consultations";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  QueuePageSkeleton,
  QueueListSkeleton,
} from "@/features/consultations/components/consultation-skeleton";
import { QueueDateNavigation } from "@/features/consultations/components/queue-date-navigation";
import { QueueEmptyState } from "@/features/consultations/components/queue-empty-state";
import { QueueFilters } from "@/features/consultations/components/queue-filters";
import { QueueHeader } from "@/features/consultations/components/queue-header";
import { QueueMobileCard } from "@/features/consultations/components/queue-mobile-card";
import { QueueStats } from "@/features/consultations/components/queue-stats";
import { QueueTable } from "@/features/consultations/components/queue-table";
import {
  useOperatorAppointments,
  useOperatorQueueSummary,
} from "@/features/consultations/hooks/use-operator-appointments";
import { useQueueNavigation } from "@/features/consultations/hooks/use-queue-navigation";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { VerificationRestriction } from "@/features/schedule/components/verification-restriction";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export function PatientQueue() {
  const { user } = useAuth();
  const {
    operatorProfile,
    isPending: isProfilePending,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useOperatorProfile();

  const {
    selectedDate,
    isToday,
    rawSearch,
    setRawSearch,
    applySearchImmediately,
    progress,
    attendance,
    mode,
    status,
    page,
    limit,
    filters,
    hasActiveFilters,
    navigateToDate,
    goToPreviousDay,
    goToNextDay,
    goToToday,
    updateProgressFilter,
    updateAttendanceFilter,
    updateModeFilter,
    updateStatusFilter,
    setPage,
    updateLimit,
    clearAllFilters,
  } = useQueueNavigation();

  const eligibility = React.useMemo(
    () =>
      resolveOperatorScheduleEligibility({
        user,
        profile: operatorProfile,
      }),
    [operatorProfile, user]
  );

  const isEligible = eligibility.canManageSlots;

  const {
    appointments,
    meta,
    inlineSummary,
    isPending: isQueuePending,
    isFetching: isQueueFetching,
    isError: isQueueError,
    refetch: refetchQueue,
    isDemoPreview,
  } = useOperatorAppointments(filters, {
    enabled: !isProfilePending && isEligible,
    enablePolling: true,
  });

  const {
    summary,
    isPending: isSummaryPending,
    refetch: refetchSummary,
  } = useOperatorQueueSummary(selectedDate, {
    enabled: !isProfilePending && isEligible,
    enablePolling: true,
  });

  const resolvedSummary = summary ?? inlineSummary ?? null;

  const nextScheduledId = React.useMemo(() => {
    const active = appointments.find(
      (item) =>
        item.appointmentStatus === "Confirmed" &&
        item.consultationProgress === "Pending" &&
        item.attendance !== "Absent"
    );
    return active?.id ?? null;
  }, [appointments]);

  const handleRefresh = React.useCallback(() => {
    void refetchQueue();
    void refetchSummary();
  }, [refetchQueue, refetchSummary]);

  if (isProfilePending) {
    return <QueuePageSkeleton />;
  }

  if (isProfileError) {
    return (
      <DashboardError
        title="Unable to verify doctor profile"
        message="We couldn't verify your practitioner profile to open the Patient Queue. Please retry."
        onRetry={() => {
          void refetchProfile();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <QueueHeader
        selectedDate={selectedDate}
        isRefreshing={isQueueFetching}
        isDemoPreview={isDemoPreview}
        onRefresh={handleRefresh}
      />

      {!isEligible ? (
        <VerificationRestriction eligibility={eligibility} />
      ) : (
        <>
          <QueueStats
            summary={resolvedSummary}
            selectedDate={selectedDate}
            isLoading={isSummaryPending && !resolvedSummary}
          />

          <QueueDateNavigation
            selectedDate={selectedDate}
            isToday={isToday}
            onPreviousDay={goToPreviousDay}
            onNextDay={goToNextDay}
            onToday={goToToday}
            onSelectDate={navigateToDate}
          />

          <QueueFilters
            rawSearch={rawSearch}
            progress={progress}
            attendance={attendance}
            mode={mode}
            status={status}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={setRawSearch}
            onSearchSubmit={applySearchImmediately}
            onProgressChange={updateProgressFilter}
            onAttendanceChange={updateAttendanceFilter}
            onModeChange={updateModeFilter}
            onStatusChange={updateStatusFilter}
            onClearAll={clearAllFilters}
          />

          {isQueuePending && appointments.length === 0 ? (
            <QueueListSkeleton />
          ) : isQueueError ? (
            <DashboardError
              title="Unable to load patient queue"
              message="We couldn't retrieve scheduled patients for the selected date right now."
              onRetry={() => {
                void refetchQueue();
              }}
            />
          ) : appointments.length === 0 ? (
            <QueueEmptyState
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearAllFilters}
            />
          ) : (
            <>
              <QueueTable
                items={appointments}
                selectedDate={selectedDate}
                canOperate={isEligible}
                nextScheduledId={nextScheduledId}
              />

              <div className="space-y-3 md:hidden">
                {appointments.map((item) => (
                  <QueueMobileCard
                    key={item.id}
                    item={item}
                    canOperate={isEligible}
                    isNextUp={item.id === nextScheduledId}
                  />
                ))}
              </div>

              {meta ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                  <p>
                    Showing page{" "}
                    <span className="font-semibold text-foreground">{meta.page}</span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {Math.max(1, meta.totalPages)}
                    </span>{" "}
                    ({meta.total} {meta.total === 1 ? "patient" : "patients"})
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span>Rows:</span>
                      <Select
                        value={String(limit)}
                        onValueChange={(val) => updateLimit(Number(val))}
                      >
                        <SelectTrigger
                          aria-label="Queue items per page"
                          className="h-8 w-20 text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {QUEUE_PAGE_SIZE_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={String(opt)}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {meta.totalPages > 1 ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!meta.hasPrevPage && page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <ChevronLeft className="size-3.5" aria-hidden="true" />
                          <span>Previous</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!meta.hasNextPage}
                          onClick={() => setPage((p) => p + 1)}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <span>Next</span>
                          <ChevronRight className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
