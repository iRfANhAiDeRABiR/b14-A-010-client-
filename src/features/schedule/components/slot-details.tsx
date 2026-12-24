"use client";

import Link from "next/link";
import {
  Building2,
  CalendarDays,
  Clock,
  Hospital,
  Lock,
  Pencil,
  Trash2,
  UsersRound,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  calculateDurationMinutesFromHHmm,
  extractDhakaHHmm,
  formatDhakaDateHeading,
  formatDurationLabel,
  formatHHmmRange12h,
  getSlotDateInDhaka,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
} from "@/features/schedule/utils/slot-validation";
import { formatCurrency, formatDate } from "@/utils";

export interface SlotDetailsDialogProps {
  slot: ConsultationSlot | null;
  open: boolean;
  canManageSlots: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (slot: ConsultationSlot) => void;
  onDelete: (slot: ConsultationSlot) => void;
}

export function SlotDetailsDialog({
  slot,
  open,
  canManageSlots,
  onOpenChange,
  onEdit,
  onDelete,
}: SlotDetailsDialogProps) {
  if (!slot) {
    return null;
  }

  const slotDate = getSlotDateInDhaka(slot.startAt);
  const startHHmm = extractDhakaHHmm(slot.startAt);
  const endHHmm = extractDhakaHHmm(slot.endAt);
  const durationMins = calculateDurationMinutesFromHHmm(startHHmm, endHHmm);
  const isPast = isSlotInPastByStartAt(slot.startAt);
  const editable = canManageSlots && canEditConsultationSlot(slot);
  const deletable = canManageSlots && canDeleteConsultationSlot(slot);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <DialogTitle>Consultation Slot Details</DialogTitle>
            <SlotStatusBadge status={slot.status} isPast={isPast} />
          </div>
          <DialogDescription>
            Schedule window details in Asia/Dhaka (BST).
          </DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 rounded-xl border border-border bg-muted/25 p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              <span>Date</span>
            </dt>
            <dd className="text-right font-semibold text-foreground">
              {slotDate ? formatDhakaDateHeading(slotDate) : "Scheduled"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              <span>Time Window</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {formatHHmmRange12h(startHHmm, endHHmm)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Duration</dt>
            <dd className="font-medium text-foreground">
              {formatDurationLabel(durationMins)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              {slot.consultationMode === "Online" ? (
                <Video className="size-4 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-4 text-primary" aria-hidden="true" />
              )}
              <span>Consultation Mode</span>
            </dt>
            <dd className="font-medium text-foreground">
              {slot.consultationMode}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Consultation Fee</dt>
            <dd className="font-heading font-bold text-foreground tabular-nums">
              {formatCurrency(slot.consultationFee)}
            </dd>
          </div>

          {slot.clinicName ? (
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Building2 className="size-4 text-primary" aria-hidden="true" />
                <span>Clinic</span>
              </dt>
              <dd className="text-right font-medium text-foreground">
                {slot.clinicName}
              </dd>
            </div>
          ) : null}
        </dl>

        {slot.status === "held" ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-subtle/45 p-3 text-xs leading-relaxed text-foreground">
            <Lock className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <span>
              A patient is currently completing checkout for this slot. Editing or
              deleting is locked while the reservation hold is active.
            </span>
          </div>
        ) : slot.status === "booked" ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-subtle/45 p-3 text-xs leading-relaxed text-foreground">
            <UsersRound className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
            <span>
              Confirmed patient consultation. Open this visit in your Patient Queue
              to review intake notes, mark attendance, and manage consultation progress.
            </span>
          </div>
        ) : null}

        {slot.createdAt || slot.updatedAt ? (
          <p className="text-[11px] text-muted-foreground">
            {slot.createdAt ? `Created: ${formatDate(slot.createdAt)}` : ""}
            {slot.createdAt && slot.updatedAt ? " · " : ""}
            {slot.updatedAt ? `Updated: ${formatDate(slot.updatedAt)}` : ""}
          </p>
        ) : null}

        <Separator />

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>

          {slot.status === "booked" ? (
            <Button
              asChild
              size="sm"
              className="gap-1.5"
            >
              <Link
                href={
                  slot.appointmentId
                    ? ROUTE_HELPERS.operatorConsultation(slot.appointmentId)
                    : ROUTE_HELPERS.operatorQueueDate(slotDate)
                }
                onClick={() => onOpenChange(false)}
              >
                <UsersRound className="size-4" aria-hidden="true" />
                <span>
                  {slot.appointmentId ? "View Consultation" : "Open Patient Queue"}
                </span>
              </Link>
            </Button>
          ) : null}

          {editable ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onEdit(slot);
              }}
              className="gap-1.5"
            >
              <Pencil className="size-4" aria-hidden="true" />
              <span>Edit Slot</span>
            </Button>
          ) : null}

          {deletable ? (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => {
                onOpenChange(false);
                onDelete(slot);
              }}
              className="gap-1.5"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>Delete Slot</span>
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
