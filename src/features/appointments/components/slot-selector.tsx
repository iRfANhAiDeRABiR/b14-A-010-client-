"use client";

import * as React from "react";
import { AlertCircle, CalendarX2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SlotGroup } from "@/features/appointments/components/slot-group";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  formatDhakaShortDate,
  groupSlotsByPeriod,
  isSlotSelectable,
} from "@/features/appointments/utils/availability.utils";

export interface SlotSelectorProps {
  slots: readonly AppointmentSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: AppointmentSlot) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  nextAvailableDate?: string | null;
  onChooseNextAvailableDate?: (dateStr: string) => void;
  onChooseAnotherDate?: () => void;
}

export function SlotSelector({
  slots,
  selectedSlotId,
  onSelectSlot,
  isLoading,
  isError,
  onRetry,
  nextAvailableDate,
  onChooseNextAvailableDate,
  onChooseAnotherDate,
}: SlotSelectorProps) {
  const grouped = React.useMemo(() => groupSlotsByPeriod(slots), [slots]);

  const totalDisplayed =
    grouped.morning.length + grouped.afternoon.length + grouped.evening.length;
  const selectableCount = slots.filter((slot) => isSlotSelectable(slot)).length;

  return (
    <div className="space-y-3" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Available Time Slots
        </p>
        {!isLoading && !isError && selectableCount > 0 ? (
          <span className="text-[11px] font-medium text-success">
            {selectableCount === 1
              ? "1 slot open"
              : `${selectableCount} slots open`}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div
          aria-label="Loading available time slots"
          aria-busy="true"
          className="grid grid-cols-2 gap-2"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={`slot-skeleton-${index}`} className="h-10 rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive-border bg-destructive-subtle/40 p-4 text-center"
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-destructive">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>Unable to load appointment slots.</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        </div>
      ) : totalDisplayed === 0 || selectableCount === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center">
          <div className="mx-auto flex size-9 items-center justify-center rounded-lg bg-card text-muted-foreground shadow-2xs">
            <CalendarX2 className="size-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              No appointments are available on this date.
            </p>
            <p className="text-xs text-muted-foreground">
              Try selecting another date or switching consultation mode.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {nextAvailableDate && onChooseNextAvailableDate ? (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => onChooseNextAvailableDate(nextAvailableDate)}
              >
                Next Available ({formatDhakaShortDate(nextAvailableDate)})
              </Button>
            ) : null}

            {onChooseAnotherDate ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onChooseAnotherDate}
              >
                Choose Another Date
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <SlotGroup
            title="Morning"
            slots={grouped.morning}
            selectedSlotId={selectedSlotId}
            onSelectSlot={onSelectSlot}
          />
          <SlotGroup
            title="Afternoon"
            slots={grouped.afternoon}
            selectedSlotId={selectedSlotId}
            onSelectSlot={onSelectSlot}
          />
          <SlotGroup
            title="Evening"
            slots={grouped.evening}
            selectedSlotId={selectedSlotId}
            onSelectSlot={onSelectSlot}
          />
        </div>
      )}
    </div>
  );
}
