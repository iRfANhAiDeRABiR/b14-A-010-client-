"use client";

import { Clock } from "lucide-react";

import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import { isSlotSelectable } from "@/features/appointments/utils/availability.utils";
import { cn } from "@/lib/utils";
import { formatTime } from "@/utils";

export interface SlotGroupProps {
  title: string;
  slots: readonly AppointmentSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: AppointmentSlot) => void;
}

export function SlotGroup({
  title,
  slots,
  selectedSlotId,
  onSelectSlot,
}: SlotGroupProps) {
  if (slots.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Clock className="size-3.5 text-primary/80" aria-hidden="true" />
        <span>{title}</span>
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
        {slots.map((slot) => {
          const selectable = isSlotSelectable(slot);
          const isSelected = selectable && selectedSlotId === slot.id;
          const timeLabel = formatTime(slot.startAt);

          return (
            <button
              key={slot.id}
              type="button"
              disabled={!selectable}
              aria-pressed={isSelected}
              aria-label={
                selectable
                  ? `${timeLabel}, ${slot.consultationMode} consultation${isSelected ? ", selected" : ""}`
                  : `${timeLabel}, unavailable`
              }
              onClick={() => {
                if (selectable) {
                  onSelectSlot(slot);
                }
              }}
              className={cn(
                "flex min-h-10 items-center justify-center rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !selectable &&
                  "cursor-not-allowed border-border/60 bg-muted/40 text-muted-foreground/55 line-through",
                selectable &&
                  !isSelected &&
                  "cursor-pointer border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent hover:text-accent-foreground",
                isSelected &&
                  "border-primary bg-primary text-primary-foreground shadow-xs"
              )}
            >
              {timeLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
