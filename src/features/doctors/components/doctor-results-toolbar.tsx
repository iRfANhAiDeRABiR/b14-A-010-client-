"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { DoctorSort } from "@/features/doctors/components/doctor-sort";
import { DoctorViewToggle } from "@/features/doctors/components/doctor-view-toggle";
import type {
  DoctorSortOption,
  DoctorViewMode,
} from "@/features/doctors/types/doctor.types";
import { formatResultRangeSummary } from "@/features/doctors/utils/doctor-query.utils";

export interface DoctorResultsToolbarProps {
  page: number;
  limit: number;
  total: number;
  visibleCount: number;
  isInitialLoading: boolean;
  isFetching: boolean;
  isShowingPreviousPage: boolean;
  sort: DoctorSortOption;
  onSortChange: (sort: DoctorSortOption) => void;
  viewMode: DoctorViewMode;
  onViewModeChange: (mode: DoctorViewMode) => void;
  mobileFilterTrigger?: React.ReactNode;
}

export function DoctorResultsToolbar({
  page,
  limit,
  total,
  visibleCount,
  isInitialLoading,
  isFetching,
  isShowingPreviousPage,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  mobileFilterTrigger,
}: DoctorResultsToolbarProps) {
  const summaryText = isInitialLoading
    ? "Searching verified specialists…"
    : formatResultRangeSummary({ page, limit, total, visibleCount });

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2.5">
        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-sm font-medium text-foreground"
        >
          {summaryText}
        </p>

        {!isInitialLoading && isFetching ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
            <Loader2 className="size-3 animate-spin" aria-hidden="true" />
            <span>{isShowingPreviousPage ? "Loading page…" : "Updating…"}</span>
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        {mobileFilterTrigger}
        <div className="flex items-center gap-2">
          <DoctorSort value={sort} onChange={onSortChange} />
          <DoctorViewToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      </div>
    </div>
  );
}
