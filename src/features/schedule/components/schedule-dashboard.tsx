"use client";

import * as React from "react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { CALENDAR_RANGE_FETCH_LIMIT } from "@/constants/schedule";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { CreateSlotDialog } from "@/features/schedule/components/create-slot-dialog";
import { DeleteSlotDialog } from "@/features/schedule/components/delete-slot-dialog";
import { EditSlotDialog } from "@/features/schedule/components/edit-slot-dialog";
import { ScheduleDayView } from "@/features/schedule/components/schedule-day-view";
import { ScheduleEmptyState } from "@/features/schedule/components/schedule-empty-state";
import { ScheduleHeader } from "@/features/schedule/components/schedule-header";
import { ScheduleListView } from "@/features/schedule/components/schedule-list-view";
import { ScheduleMonthView } from "@/features/schedule/components/schedule-month-view";
import { ScheduleSkeleton } from "@/features/schedule/components/schedule-skeleton";
import { ScheduleStats } from "@/features/schedule/components/schedule-stats";
import { ScheduleToolbar } from "@/features/schedule/components/schedule-toolbar";
import { ScheduleWeekView } from "@/features/schedule/components/schedule-week-view";
import { SelectedDaySchedule } from "@/features/schedule/components/selected-day-schedule";
import { SlotDetailsDialog } from "@/features/schedule/components/slot-details";
import { VerificationRestriction } from "@/features/schedule/components/verification-restriction";
import { useOperatorScheduleStats } from "@/features/schedule/hooks/use-operator-schedule-stats";
import { useOperatorSlots } from "@/features/schedule/hooks/use-operator-slots";
import { useScheduleNavigation } from "@/features/schedule/hooks/use-schedule-navigation";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import { groupSlotsByDhakaDate } from "@/features/schedule/utils/calendar.utils";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export function ScheduleDashboard() {
  const { user } = useAuth();
  const {
    operatorProfile,
    isPending: isProfilePending,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useOperatorProfile();

  const {
    filters,
    todayStr,
    visibleRange,
    hasActiveFilters,
    requestedCreateAction,
    setView,
    selectDate,
    updateFilters,
    goToPreviousPeriod,
    goToNextPeriod,
    goToToday,
    clearFilters,
  } = useScheduleNavigation();

  const eligibility = React.useMemo(
    () =>
      resolveOperatorScheduleEligibility({
        user,
        profile: operatorProfile,
      }),
    [operatorProfile, user]
  );

  const isCalendarView = filters.view !== "list";

  const slotQueryParams = React.useMemo(
    () => ({
      ...(visibleRange.dateFrom ? { dateFrom: visibleRange.dateFrom } : {}),
      ...(visibleRange.dateTo ? { dateTo: visibleRange.dateTo } : {}),
      ...(filters.mode ? { consultationMode: filters.mode } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      sort: filters.sort,
      page: isCalendarView ? 1 : filters.page,
      limit: isCalendarView ? CALENDAR_RANGE_FETCH_LIMIT : filters.limit,
    }),
    [filters.limit, filters.mode, filters.page, filters.sort, filters.status, isCalendarView, visibleRange.dateFrom, visibleRange.dateTo]
  );

  const {
    slots,
    meta,
    isPending: isSlotsPending,
    isFetching: isSlotsFetching,
    isError: isSlotsError,
    refetch: refetchSlots,
    isDemoPreview,
  } = useOperatorSlots({
    params: slotQueryParams,
    enabled: !isProfilePending,
    enablePolling: true,
  });

  const {
    summary,
    isPending: isStatsPending,
    isError: isStatsError,
    refetch: refetchStats,
  } = useOperatorScheduleStats({
    dateFrom: visibleRange.dateFrom,
    dateTo: visibleRange.dateTo,
    enabled: !isProfilePending,
  });

  const [createDraft, setCreateDraft] = React.useState<{
    date?: string;
    startTime?: string;
  } | null>(null);
  const [dismissedQueryAction, setDismissedQueryAction] = React.useState(false);

  const [slotForDetails, setSlotForDetails] =
    React.useState<ConsultationSlot | null>(null);
  const [slotToEdit, setSlotToEdit] = React.useState<ConsultationSlot | null>(
    null
  );
  const [slotToDelete, setSlotToDelete] =
    React.useState<ConsultationSlot | null>(null);

  const slotsByDate = React.useMemo(
    () => groupSlotsByDhakaDate(slots),
    [slots]
  );

  const selectedDaySlots = React.useMemo(
    () => slotsByDate.get(filters.date) ?? [],
    [filters.date, slotsByDate]
  );

  // Conflict check has complete range ONLY when viewing unfiltered calendar range
  // without truncated pagination.
  const isCompleteRangeKnown =
    isCalendarView && !filters.mode && !filters.status && meta.total <= meta.limit;

  const isCreateDialogOpen =
    Boolean(createDraft) ||
    (requestedCreateAction &&
      eligibility.canManageSlots &&
      !dismissedQueryAction);

  const openCreateModal = (dateStr?: string, startHHmm?: string) => {
    if (!eligibility.canManageSlots) {
      return;
    }
    setCreateDraft({
      date: dateStr ?? filters.date,
      startTime: startHHmm,
    });
  };

  if (isProfilePending && !operatorProfile) {
    return <ScheduleSkeleton />;
  }

  return (
    <div className="space-y-6">
      <ScheduleHeader
        canManageSlots={eligibility.canManageSlots}
        isFetching={isSlotsFetching}
        isDemoPreview={isDemoPreview}
        onRefresh={() => {
          void refetchSlots();
          void refetchStats();
        }}
        onOpenCreate={() => openCreateModal(filters.date)}
      />

      {isProfileError ? (
        <DashboardError
          title="Unable to verify doctor profile permissions"
          message="We couldn't confirm your current verification status right now. Retry below."
          onRetry={() => {
            void refetchProfile();
          }}
        />
      ) : (
        <VerificationRestriction eligibility={eligibility} />
      )}

      <ScheduleStats
        summary={summary}
        periodLabel={visibleRange.periodHeading}
        isLoading={isStatsPending && !summary}
        isError={isStatsError}
        onRetry={() => {
          void refetchStats();
        }}
      />

      <ScheduleToolbar
        filters={filters}
        periodHeading={visibleRange.periodHeading}
        hasActiveFilters={hasActiveFilters}
        onViewChange={setView}
        onPrevious={goToPreviousPeriod}
        onToday={goToToday}
        onNext={goToNextPeriod}
        onModeChange={(mode) => updateFilters({ mode, page: 1 })}
        onStatusChange={(status) => updateFilters({ status, page: 1 })}
        onSortChange={(sort) => updateFilters({ sort, page: 1 })}
        onDatePreset={({ dateFrom, dateTo }) =>
          updateFilters({ dateFrom, dateTo, page: 1 })
        }
        onClearFilters={clearFilters}
      />

      {isSlotsError ? (
        <DashboardError
          title="Unable to load schedule slots"
          message="We could not retrieve your consultation slots right now. Please retry."
          onRetry={() => {
            void refetchSlots();
          }}
        />
      ) : isSlotsPending && slots.length === 0 ? (
        <ScheduleSkeleton />
      ) : filters.view === "list" && slots.length === 0 ? (
        <ScheduleEmptyState
          hasFilters={hasActiveFilters}
          canManageSlots={eligibility.canManageSlots}
          onClearFilters={clearFilters}
          onCreateFirstSlot={() => openCreateModal(todayStr)}
        />
      ) : (
        <div className="space-y-6">
          {filters.view === "month" ? (
            <>
              <ScheduleMonthView
                selectedDate={filters.date}
                todayStr={todayStr}
                slots={slots}
                canManageSlots={eligibility.canManageSlots}
                onSelectDate={selectDate}
                onOpenDayView={(dateStr) =>
                  updateFilters({ view: "day", date: dateStr }, "push")
                }
                onQuickCreate={(dateStr) => openCreateModal(dateStr)}
                onSelectSlot={(slot) => setSlotForDetails(slot)}
              />

              <SelectedDaySchedule
                selectedDate={filters.date}
                todayStr={todayStr}
                slots={selectedDaySlots}
                canManageSlots={eligibility.canManageSlots}
                onQuickCreate={(dateStr) => openCreateModal(dateStr)}
                onSelectSlot={(slot) => setSlotForDetails(slot)}
                onEditSlot={(slot) => setSlotToEdit(slot)}
                onDeleteSlot={(slot) => setSlotToDelete(slot)}
              />
            </>
          ) : filters.view === "week" ? (
            <>
              <ScheduleWeekView
                selectedDate={filters.date}
                todayStr={todayStr}
                slots={slots}
                canManageSlots={eligibility.canManageSlots}
                onSelectDate={selectDate}
                onQuickCreate={(dateStr, startHHmm) =>
                  openCreateModal(dateStr, startHHmm)
                }
                onSelectSlot={(slot) => setSlotForDetails(slot)}
              />

              <SelectedDaySchedule
                selectedDate={filters.date}
                todayStr={todayStr}
                slots={selectedDaySlots}
                canManageSlots={eligibility.canManageSlots}
                onQuickCreate={(dateStr) => openCreateModal(dateStr)}
                onSelectSlot={(slot) => setSlotForDetails(slot)}
                onEditSlot={(slot) => setSlotToEdit(slot)}
                onDeleteSlot={(slot) => setSlotToDelete(slot)}
              />
            </>
          ) : filters.view === "day" ? (
            <ScheduleDayView
              selectedDate={filters.date}
              todayStr={todayStr}
              slots={selectedDaySlots}
              canManageSlots={eligibility.canManageSlots}
              onQuickCreate={(dateStr) => openCreateModal(dateStr)}
              onSelectSlot={(slot) => setSlotForDetails(slot)}
              onEditSlot={(slot) => setSlotToEdit(slot)}
              onDeleteSlot={(slot) => setSlotToDelete(slot)}
            />
          ) : (
            <ScheduleListView
              slots={slots}
              meta={meta}
              canManageSlots={eligibility.canManageSlots}
              isUpdating={isSlotsFetching}
              onSelectSlot={(slot) => setSlotForDetails(slot)}
              onEditSlot={(slot) => setSlotToEdit(slot)}
              onDeleteSlot={(slot) => setSlotToDelete(slot)}
              onPageChange={(nextPage) => updateFilters({ page: nextPage })}
              onLimitChange={(nextLimit) =>
                updateFilters({ limit: nextLimit, page: 1 })
              }
            />
          )}

          {/* Availability Legend */}
          <div
            aria-label="Schedule availability legend"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground"
          >
            <span className="font-semibold tracking-wide text-foreground uppercase">
              Availability Legend:
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-success"
              />
              <span>Available</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-warning"
              />
              <span>Held (Checkout Pending)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-info"
              />
              <span>Booked</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-muted-foreground/50"
              />
              <span>Cancelled</span>
            </span>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <CreateSlotDialog
        open={isCreateDialogOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setCreateDraft(null);
            setDismissedQueryAction(true);
          }
        }}
        user={user}
        profile={operatorProfile}
        prefillDate={createDraft?.date ?? filters.date}
        prefillStartTime={createDraft?.startTime}
        existingSlots={slots}
        isCompleteRangeKnown={isCompleteRangeKnown}
      />

      <EditSlotDialog
        slot={slotToEdit}
        open={Boolean(slotToEdit)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSlotToEdit(null);
          }
        }}
        user={user}
        profile={operatorProfile}
        existingSlots={slots}
        isCompleteRangeKnown={isCompleteRangeKnown}
      />

      <DeleteSlotDialog
        slot={slotToDelete}
        open={Boolean(slotToDelete)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSlotToDelete(null);
          }
        }}
      />

      <SlotDetailsDialog
        slot={slotForDetails}
        open={Boolean(slotForDetails)}
        canManageSlots={eligibility.canManageSlots}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSlotForDetails(null);
          }
        }}
        onEdit={(slot) => setSlotToEdit(slot)}
        onDelete={(slot) => setSlotToDelete(slot)}
      />
    </div>
  );
}
