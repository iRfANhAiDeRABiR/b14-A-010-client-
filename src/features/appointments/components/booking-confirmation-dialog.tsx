"use client";

import { CalendarDays, Clock, Hospital, Video } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { formatCurrency } from "@/utils";

export interface BookingConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorName: string;
  selectedDate: string;
  selectedSlot: AppointmentSlot | null;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function BookingConfirmationDialog({
  open,
  onOpenChange,
  doctorName,
  selectedDate,
  selectedSlot,
  isSubmitting,
  onConfirm,
}: BookingConfirmationDialogProps) {
  if (!selectedSlot) {
    return null;
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting && !nextOpen) {
          return;
        }
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reserve this appointment?</AlertDialogTitle>
          <AlertDialogDescription>
            Your appointment time will be temporarily held while you complete
            payment.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <dl className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-4 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Doctor</dt>
            <dd className="font-semibold text-foreground">{doctorName}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
              <span>Date</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {formatDhakaDateHeading(selectedDate)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-3.5 text-primary" aria-hidden="true" />
              <span>Time</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {formatSlotTimeRange(selectedSlot)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              {selectedSlot.consultationMode === "Online" ? (
                <Video className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-3.5 text-primary" aria-hidden="true" />
              )}
              <span>Consultation Type</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {selectedSlot.consultationMode}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-t border-border/70 pt-2.5">
            <dt className="font-semibold text-foreground">Consultation Fee</dt>
            <dd className="font-heading text-base font-bold text-foreground">
              {formatCurrency(selectedSlot.consultationFee)}
            </dd>
          </div>
        </dl>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            loading={isSubmitting}
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            Reserve Appointment
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
