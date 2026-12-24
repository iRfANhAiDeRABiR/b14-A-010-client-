"use client";

import {
  CalendarPlus,
  Hospital,
  Pencil,
  Trash2,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  extractDhakaHHmm,
  formatDhakaDateHeading,
  formatHHmmRange12h,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
} from "@/features/schedule/utils/slot-validation";
import { formatCurrency } from "@/utils";

export interface SelectedDayScheduleProps {
  selectedDate: string;
  todayStr: string;
  slots: readonly ConsultationSlot[];
  canManageSlots: boolean;
  onQuickCreate: (dateStr: string) => void;
  onSelectSlot: (slot: ConsultationSlot) => void;
  onEditSlot: (slot: ConsultationSlot) => void;
  onDeleteSlot: (slot: ConsultationSlot) => void;
}

export function SelectedDaySchedule({
  selectedDate,
  todayStr,
  slots,
  canManageSlots,
  onQuickCreate,
  onSelectSlot,
  onEditSlot,
  onDeleteSlot,
}: SelectedDayScheduleProps) {
  const isPastDate = selectedDate < todayStr;
  const sorted = [...slots].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  );

  return (
    <section
      aria-label="Selected date schedule"
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Selected Date Schedule
          </p>
          <h3 className="font-heading text-base font-semibold text-foreground">
            {formatDhakaDateHeading(selectedDate)}
          </h3>
        </div>

        {canManageSlots && !isPastDate ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onQuickCreate(selectedDate)}
            className="gap-1.5"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            <span>Add Slot on Date</span>
          </Button>
        ) : null}
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-foreground">
              No consultations scheduled
            </p>
            <p className="text-xs text-muted-foreground">
              There are no consultation slots for the selected date.
            </p>
          </div>
          {canManageSlots && !isPastDate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => onQuickCreate(selectedDate)}
              className="shrink-0 gap-1.5"
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>Add a Slot</span>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {sorted.map((slot) => {
            const startHHmm = extractDhakaHHmm(slot.startAt);
            const endHHmm = extractDhakaHHmm(slot.endAt);
            const isPast = isSlotInPastByStartAt(slot.startAt);
            const editable = canManageSlots && canEditConsultationSlot(slot);
            const deletable = canManageSlots && canDeleteConsultationSlot(slot);

            return (
              <div
                key={slot.id}
                className="flex flex-col gap-3 bg-card p-3.5 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectSlot(slot)}
                    className="font-heading text-sm font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {formatHHmmRange12h(startHHmm, endHHmm)}
                  </button>

                  <SlotStatusBadge status={slot.status} isPast={isPast} />

                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    {slot.consultationMode === "Online" ? (
                      <Video
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Hospital
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    {slot.consultationMode}
                  </span>

                  <span className="text-xs font-semibold text-foreground tabular-nums">
                    {formatCurrency(slot.consultationFee)}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelectSlot(slot)}
                    className="h-8 px-2.5 text-xs"
                  >
                    View
                  </Button>

                  {editable ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEditSlot(slot)}
                      aria-label={`Edit slot ${formatHHmmRange12h(startHHmm, endHHmm)}`}
                      className="h-8 gap-1 px-2.5 text-xs"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                  ) : null}

                  {deletable ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onDeleteSlot(slot)}
                      aria-label={`Delete slot ${formatHHmmRange12h(startHHmm, endHHmm)}`}
                      className="h-8 gap-1 px-2.5 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
