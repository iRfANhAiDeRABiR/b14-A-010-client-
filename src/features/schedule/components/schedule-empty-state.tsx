import { CalendarPlus, CalendarX2, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface ScheduleEmptyStateProps {
  hasFilters: boolean;
  canManageSlots: boolean;
  onClearFilters?: () => void;
  onCreateFirstSlot?: () => void;
}

export function ScheduleEmptyState({
  hasFilters,
  canManageSlots,
  onClearFilters,
  onCreateFirstSlot,
}: ScheduleEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-2xs">
      <span className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
        <CalendarX2 className="size-6" aria-hidden="true" />
      </span>

      <h3 className="font-heading text-lg font-semibold text-foreground">
        {hasFilters
          ? "No matching slots found"
          : "Start building your consultation schedule"}
      </h3>

      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {hasFilters
          ? "No slots matched the active date, mode, or status filters. Clear filters to view your complete schedule."
          : "Create your first consultation slot so patients can discover your available appointment times."}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && onClearFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="gap-1.5"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </Button>
        ) : null}

        {canManageSlots && !hasFilters && onCreateFirstSlot ? (
          <Button
            type="button"
            onClick={onCreateFirstSlot}
            className="gap-1.5"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            <span>Create Your First Slot</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
