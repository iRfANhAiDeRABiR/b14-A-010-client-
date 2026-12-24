"use client";

import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Hospital,
  Pencil,
  Trash2,
  UsersRound,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  calculateDurationMinutesFromHHmm,
  extractDhakaHHmm,
  formatDhakaShortDate,
  formatDurationLabel,
  formatHHmmRange12h,
  getSlotDateInDhaka,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
} from "@/features/schedule/utils/slot-validation";
import { formatCurrency } from "@/utils";

export interface ScheduleSlotCardProps {
  slot: ConsultationSlot;
  canManageSlots: boolean;
  onSelect: (slot: ConsultationSlot) => void;
  onEdit: (slot: ConsultationSlot) => void;
  onDelete: (slot: ConsultationSlot) => void;
}

export function ScheduleSlotCard({
  slot,
  canManageSlots,
  onSelect,
  onEdit,
  onDelete,
}: ScheduleSlotCardProps) {
  const dateStr = getSlotDateInDhaka(slot.startAt);
  const startHHmm = extractDhakaHHmm(slot.startAt);
  const endHHmm = extractDhakaHHmm(slot.endAt);
  const durationMins = calculateDurationMinutesFromHHmm(startHHmm, endHHmm);
  const isPast = isSlotInPastByStartAt(slot.startAt);
  const editable = canManageSlots && canEditConsultationSlot(slot);
  const deletable = canManageSlots && canDeleteConsultationSlot(slot);

  return (
    <article className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>{dateStr ? formatDhakaShortDate(dateStr) : "Scheduled"}</span>
          </p>
          <p className="font-heading text-sm font-semibold text-foreground">
            {formatHHmmRange12h(startHHmm, endHHmm)}
          </p>
        </div>

        <SlotStatusBadge status={slot.status} isPast={isPast} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/35 p-3 text-xs">
        <div className="flex items-center gap-3 text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            {slot.consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Hospital className="size-3.5 text-primary" aria-hidden="true" />
            )}
            {slot.consultationMode}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDurationLabel(durationMins)}
          </span>
        </div>

        <span className="font-heading text-sm font-bold text-foreground tabular-nums">
          {formatCurrency(slot.consultationFee)}
        </span>
      </div>

      <Separator />

      <div className="flex flex-wrap items-center gap-2">
        {slot.status === "booked" ? (
          <Button asChild size="sm" className="h-8 flex-1 gap-1 text-xs">
            <Link
              href={
                slot.appointmentId
                  ? ROUTE_HELPERS.operatorConsultation(slot.appointmentId)
                  : ROUTE_HELPERS.operatorQueueDate(dateStr)
              }
            >
              <UsersRound className="size-3.5" aria-hidden="true" />
              <span>
                {slot.appointmentId ? "View Consultation" : "Open Patient Queue"}
              </span>
            </Link>
          </Button>
        ) : null}

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onSelect(slot)}
          className="h-8 flex-1 text-xs"
        >
          View Details
        </Button>

        {editable ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onEdit(slot)}
            className="h-8 gap-1 px-3 text-xs"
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
            onClick={() => onDelete(slot)}
            className="h-8 gap-1 px-3 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span>Delete</span>
          </Button>
        ) : null}
      </div>
    </article>
  );
}
