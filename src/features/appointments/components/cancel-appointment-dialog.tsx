"use client";

import * as React from "react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useCancelAppointment } from "@/features/appointments/hooks/use-cancel-appointment";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  formatDhakaShortDate,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { formatCurrency } from "@/utils";

export interface CancelAppointmentDialogProps {
  appointment: AppointmentRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancelled?: (updated: AppointmentRecord) => void;
}

export function CancelAppointmentDialog({
  appointment,
  open,
  onOpenChange,
  onCancelled,
}: CancelAppointmentDialogProps) {
  const { mutateAsync: cancelAppointment, isPending } = useCancelAppointment();

  if (!appointment) {
    return null;
  }

  const slotDate = getSlotDateInDhaka(appointment.startAt);
  const formattedFee = formatCurrency(appointment.consultationFee);
  const scheduleSummary = slotDate
    ? `${formatDhakaShortDate(slotDate)} (${formatSlotTimeRange({
        startAt: appointment.startAt,
        endAt: appointment.endAt,
      })})`
    : formatSlotTimeRange({
        startAt: appointment.startAt,
        endAt: appointment.endAt,
      });

  const handleConfirmCancel = async () => {
    try {
      const updated = await cancelAppointment({
        appointmentId: appointment.id,
        doctorId: appointment.doctor.id,
      });
      onOpenChange(false);
      onCancelled?.(updated);
    } catch {
      // Error toast and 409 status reconciliation are handled in useCancelAppointment
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          onOpenChange(nextOpen);
        }
      }}
      title="Cancel Pending Appointment?"
      description={`Cancelling pending reservation ${appointment.appointmentReference} with ${appointment.doctor.name} scheduled for ${scheduleSummary} (${formattedFee}, unpaid hold) releases this ${appointment.consultationMode.toLowerCase()} slot immediately and cannot be undone.`}
      confirmLabel={isPending ? "Cancelling..." : "Cancel Appointment"}
      cancelLabel="Keep Reservation"
      variant="destructive"
      pending={isPending}
      onConfirm={handleConfirmCancel}
    />
  );
}
