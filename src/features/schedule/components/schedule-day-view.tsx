"use client";

import Link from "next/link";
import { CalendarPlus, Clock, Hospital, Pencil, Trash2, UsersRound, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  calculateDurationMinutesFromHHmm,
  extractDhakaHHmm,
  formatDhakaDateHeading,
  formatDurationLabel,
  formatHHmmRange12h,
  formatHHmmTo12h,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
} from "@/features/schedule/utils/slot-validation";
import { formatCurrency } from "@/utils";

export interface ScheduleDayViewProps {
  selectedDate: string;
  todayStr: string;
  slots: readonly ConsultationSlot[];
  canManageSlots: boolean;
  onQuickCreate: (dateStr: string) => void;
  onSelectSlot: (slot: ConsultationSlot) => void;
  onEditSlot: (slot: ConsultationSlot) => void;
  onDeleteSlot: (slot: ConsultationSlot) => void;
}

export function ScheduleDayView({
  selectedDate,
  todayStr,
  slots,
  canManageSlots,
  onQuickCreate,
  onSelectSlot,
  onEditSlot,
  onDeleteSlot,
}: ScheduleDayViewProps) {
  const isPastDay = selectedDate < todayStr;
  const sortedSlots = [...slots].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  );

  return (
    <section
      aria-label={`Schedule for ${formatDhakaDateHeading(selectedDate)}`}
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="space-y-0.5">
          <h3 className="font-heading text-base font-semibold text-foreground sm:text-lg">
            Schedule for {formatDhakaDateHeading(selectedDate)}
          </h3>
          <p className="text-xs text-muted-foreground">
            {sortedSlots.length}{" "}
            {sortedSlots.length === 1 ? "consultation slot" : "consultation slots"}{" "}
            (Asia/Dhaka)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={ROUTE_HELPERS.operatorQueueDate(selectedDate)}>
              <UsersRound className="size-4" aria-hidden="true" />
              <span>View Day Queue</span>
            </Link>
          </Button>

          {canManageSlots && !isPastDay ? (
            <Button
              type="button"
              size="sm"
              onClick={() => onQuickCreate(selectedDate)}
              className="gap-1.5"
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>Add Slot</span>
            </Button>
          ) : null}
        </div>
      </div>

      {sortedSlots.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center">
          <Clock className="mb-2 size-6 text-primary" aria-hidden="true" />
          <p className="font-heading text-sm font-semibold text-foreground">
            No consultations scheduled
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            There are no consultation slots for the selected date.
          </p>
          {canManageSlots && !isPastDay ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onQuickCreate(selectedDate)}
              className="mt-4 gap-1.5"
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>Add a Slot</span>
            </Button>
          ) : null}
        </div>
      ) : (
        <ol className="space-y-3">
          {sortedSlots.map((slot) => {
            const startHHmm = extractDhakaHHmm(slot.startAt);
            const endHHmm = extractDhakaHHmm(slot.endAt);
            const durationMins = calculateDurationMinutesFromHHmm(
              startHHmm,
              endHHmm
            );
            const isPast = isSlotInPastByStartAt(slot.startAt);
            const editable = canManageSlots && canEditConsultationSlot(slot);
            const deletable = canManageSlots && canDeleteConsultationSlot(slot);

            return (
              <li
                key={slot.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/35 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="w-24 shrink-0 border-r border-border/70 pr-3">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {formatHHmmTo12h(startHHmm)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDurationLabel(durationMins)}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        className="font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {formatHHmmRange12h(startHHmm, endHHmm)}
                      </button>
                      <SlotStatusBadge status={slot.status} isPast={isPast} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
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
                        {slot.consultationMode} Consultation
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {formatCurrency(slot.consultationFee)}
                      </span>
                      {slot.clinicName ? <span>{slot.clinicName}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {slot.status === "booked" ? (
                    <Button
                      asChild
                      size="sm"
                      variant="default"
                      className="h-8 gap-1 px-2.5 text-xs"
                    >
                      <Link
                        href={
                          slot.appointmentId
                            ? ROUTE_HELPERS.operatorConsultation(slot.appointmentId)
                            : ROUTE_HELPERS.operatorQueueDate(selectedDate)
                        }
                      >
                        <UsersRound className="size-3.5" aria-hidden="true" />
                        <span>
                          {slot.appointmentId ? "View Consultation" : "Patient Queue"}
                        </span>
                      </Link>
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onSelectSlot(slot)}
                    className="h-8 px-2.5 text-xs"
                  >
                    Details
                  </Button>

                  {editable ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEditSlot(slot)}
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
                      className="h-8 gap-1 px-2.5 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
