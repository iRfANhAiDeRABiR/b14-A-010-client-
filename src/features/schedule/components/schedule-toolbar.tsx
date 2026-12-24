"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScheduleFiltersBar } from "@/features/schedule/components/schedule-filters";
import { ScheduleViewSwitcher } from "@/features/schedule/components/schedule-view-switcher";
import type {
  ScheduleFilters,
  ScheduleSortOption,
  ScheduleViewMode,
  SlotStatus,
} from "@/features/schedule/types/slot.types";
import type { ConsultationMode } from "@/types";

export interface ScheduleToolbarProps {
  filters: ScheduleFilters;
  periodHeading: string;
  hasActiveFilters: boolean;
  onViewChange: (view: ScheduleViewMode) => void;
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
  onModeChange: (mode: ConsultationMode | undefined) => void;
  onStatusChange: (status: SlotStatus | undefined) => void;
  onSortChange: (sort: ScheduleSortOption) => void;
  onDatePreset: (next: { dateFrom?: string; dateTo?: string }) => void;
  onClearFilters: () => void;
}

export function ScheduleToolbar({
  filters,
  periodHeading,
  hasActiveFilters,
  onViewChange,
  onPrevious,
  onToday,
  onNext,
  onModeChange,
  onStatusChange,
  onSortChange,
  onDatePreset,
  onClearFilters,
}: ScheduleToolbarProps) {
  const showPeriodNav = filters.view !== "list";

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        {/* Left: Period Navigation + Active Range Heading */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {showPeriodNav ? (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onPrevious}
                aria-label={`Previous ${filters.view}`}
                className="h-9 px-2.5"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Previous</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onToday}
                className="h-9 px-3 text-xs sm:text-sm"
              >
                Today
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onNext}
                aria-label={`Next ${filters.view}`}
                className="h-9 px-2.5"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ) : null}

          <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
            {periodHeading}
          </h2>
        </div>

        {/* Right: Segmented View Switcher */}
        <ScheduleViewSwitcher value={filters.view} onChange={onViewChange} />
      </div>

      <ScheduleFiltersBar
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onModeChange={onModeChange}
        onStatusChange={onStatusChange}
        onSortChange={onSortChange}
        onDatePreset={onDatePreset}
        onClearFilters={onClearFilters}
      />
    </div>
  );
}
