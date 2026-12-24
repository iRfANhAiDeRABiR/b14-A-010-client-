"use client";

import { Plus } from "lucide-react";

import { CalendarSlotEvent } from "@/features/schedule/components/calendar-slot-event";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import { summarizeSlotsByStatus } from "@/features/schedule/utils/calendar.utils";
import type { CalendarGridCell } from "@/features/schedule/utils/calendar.utils";
import { cn } from "@/lib/utils";

export interface CalendarDayCellProps {
  cell: CalendarGridCell;
  slots: readonly ConsultationSlot[];
  isToday: boolean;
  isSelected: boolean;
  isPastDate: boolean;
  canCreate: boolean;
  onSelectDate: (dateStr: string) => void;
  onOpenDayView: (dateStr: string) => void;
  onQuickCreate: (dateStr: string) => void;
  onSelectSlot: (slot: ConsultationSlot) => void;
}

export function CalendarDayCell({
  cell,
  slots,
  isToday,
  isSelected,
  isPastDate,
  canCreate,
  onSelectDate,
  onOpenDayView,
  onQuickCreate,
  onSelectSlot,
}: CalendarDayCellProps) {
  const counts = summarizeSlotsByStatus(slots);
  const visibleEvents = slots.slice(0, 2);
  const overflowCount = Math.max(0, slots.length - visibleEvents.length);

  return (
    <div
      role="gridcell"
      aria-selected={isSelected}
      className={cn(
        "group/cell relative flex min-h-[112px] flex-col gap-1.5 border-r border-b border-border/80 p-2 transition-colors last:border-r-0",
        !cell.inCurrentMonth && "bg-muted/25 text-muted-foreground",
        isPastDate && cell.inCurrentMonth && "bg-muted/15",
        isSelected && "bg-accent/55 ring-2 ring-inset ring-primary"
      )}
    >
      {/* Day Number + Quick Add */}
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => onSelectDate(cell.dateStr)}
          aria-current={isToday ? "date" : undefined}
          aria-label={`Select ${cell.dateStr}${slots.length > 0 ? `, ${slots.length} consultation slots` : ""}`}
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isToday
              ? "bg-primary text-primary-foreground"
              : isSelected
                ? "bg-navy text-white dark:bg-primary dark:text-primary-foreground"
                : cell.inCurrentMonth
                  ? "text-foreground hover:bg-muted"
                  : "text-muted-foreground hover:bg-muted"
          )}
        >
          {cell.dayNumber}
        </button>

        {canCreate && !isPastDate ? (
          <button
            type="button"
            onClick={() => onQuickCreate(cell.dateStr)}
            aria-label={`Create slot on ${cell.dateStr}`}
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/cell:opacity-100 hover:bg-accent hover:text-primary focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Concise Status Summary Strip when slots exist */}
      {counts.total > 0 ? (
        <div className="flex flex-wrap gap-1 text-[10px] font-medium">
          {counts.available > 0 ? (
            <span className="rounded bg-success-subtle px-1.5 py-0.5 text-success">
              {counts.available} Avail
            </span>
          ) : null}
          {counts.booked > 0 ? (
            <span className="rounded bg-info-subtle px-1.5 py-0.5 text-info">
              {counts.booked} Booked
            </span>
          ) : null}
          {counts.held > 0 ? (
            <span className="rounded bg-warning-subtle px-1.5 py-0.5 text-warning">
              {counts.held} Held
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Up to 2 Visible Events + "+N more" */}
      <div className="space-y-1">
        {visibleEvents.map((slot) => (
          <CalendarSlotEvent
            key={slot.id}
            slot={slot}
            compact
            onSelect={onSelectSlot}
          />
        ))}

        {overflowCount > 0 ? (
          <button
            type="button"
            onClick={() => onOpenDayView(cell.dateStr)}
            className="w-full rounded-md px-1.5 py-0.5 text-left text-[11px] font-semibold text-primary hover:bg-accent hover:underline"
          >
            +{overflowCount} more
          </button>
        ) : null}
      </div>
    </div>
  );
}
