"use client";

import { Hospital, Video } from "lucide-react";

import type { ConsultationSlot, SlotStatus } from "@/features/schedule/types/slot.types";
import {
  extractDhakaHHmm,
  formatHHmmTo12h,
} from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils";

const EVENT_TONES: Record<SlotStatus, string> = {
  available:
    "border-success-border bg-success-subtle/80 text-foreground hover:bg-success-subtle",
  held: "border-warning-border bg-warning-subtle/85 text-foreground hover:bg-warning-subtle",
  booked: "border-info-border bg-info-subtle/85 text-foreground hover:bg-info-subtle",
  cancelled:
    "border-border bg-muted/65 text-muted-foreground line-through hover:bg-muted",
};

export interface CalendarSlotEventProps {
  slot: ConsultationSlot;
  compact?: boolean;
  onSelect: (slot: ConsultationSlot) => void;
}

export function CalendarSlotEvent({
  slot,
  compact = true,
  onSelect,
}: CalendarSlotEventProps) {
  const startHHmm = extractDhakaHHmm(slot.startAt);
  const endHHmm = extractDhakaHHmm(slot.endAt);
  const start12 = formatHHmmTo12h(startHHmm);
  const end12 = formatHHmmTo12h(endHHmm);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(slot);
      }}
      aria-label={`${slot.consultationMode} consultation, ${start12} to ${end12}, ${slot.status}, ${formatCurrency(slot.consultationFee)}`}
      className={cn(
        "flex w-full items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        EVENT_TONES[slot.status]
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-1">
        {slot.consultationMode === "Online" ? (
          <Video className="size-3 shrink-0 text-primary" aria-hidden="true" />
        ) : (
          <Hospital className="size-3 shrink-0 text-primary" aria-hidden="true" />
        )}
        <span className="truncate font-semibold">{start12}</span>
      </span>

      {!compact ? (
        <span className="shrink-0 text-[10px] font-semibold tabular-nums">
          {formatCurrency(slot.consultationFee)}
        </span>
      ) : null}
    </button>
  );
}
