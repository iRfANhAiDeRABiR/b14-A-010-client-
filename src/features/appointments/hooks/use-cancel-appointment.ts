"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { cancelDemoReservation } from "@/features/appointments/fixtures/demo-bookings";
import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface CancelAppointmentVariables {
  appointmentId: string;
  doctorId?: string;
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation<AppointmentRecord, unknown, CancelAppointmentVariables>({
    retry: false,
    mutationFn: async ({ appointmentId }) => {
      if (isDevelopmentDemoModeEnabled()) {
        return cancelDemoReservation(appointmentId);
      }

      return appointmentService.cancelAppointment(appointmentId);
    },
    onSuccess: (updated, variables) => {
      queryClient.setQueryData<AppointmentRecord>(
        APPOINTMENT_QUERY_KEYS.detail(updated.id),
        updated
      );

      const doctorId = variables.doctorId ?? updated.doctor.id;
      if (doctorId) {
        void queryClient.invalidateQueries({
          queryKey: ["doctor-availability", doctorId],
        });
        void queryClient.invalidateQueries({
          queryKey: ["doctor-availability-summary", doctorId],
        });
      }

      void queryClient.invalidateQueries({
        queryKey: APPOINTMENT_QUERY_KEYS.all,
      });

      toast.success(
        "Your pending reservation has been cancelled and the slot was released.",
        { id: "appointment-cancel-success" }
      );
    },
    onError: (error, variables) => {
      // If appointment was already confirmed/paid in the meantime, reconcile server truth immediately
      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: APPOINTMENT_QUERY_KEYS.detail(variables.appointmentId),
        });
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to cancel this reservation right now. Please try again.";
      toast.error(message, { id: "appointment-cancel-error" });
    },
  });
}
