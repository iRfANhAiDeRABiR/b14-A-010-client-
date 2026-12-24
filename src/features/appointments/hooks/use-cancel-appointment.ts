"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { cancelDemoReservation } from "@/features/appointments/fixtures/demo-bookings";
import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { PATIENT_APPOINTMENTS_QUERY_KEYS } from "@/features/appointments/hooks/use-patient-appointments";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { PATIENT_ANALYTICS_QUERY_KEYS } from "@/features/patient/hooks/use-patient-analytics";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface CancelAppointmentVariables {
  appointmentId: string;
  doctorId?: string;
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  return useMutation<AppointmentRecord, unknown, CancelAppointmentVariables>({
    retry: false,
    mutationFn: async ({ appointmentId }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_CANCEL_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return cancelDemoReservation(appointmentId);
        }

        return await appointmentService.cancelAppointment(appointmentId);
      } finally {
        inFlightRef.current = false;
      }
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
      void queryClient.invalidateQueries({
        queryKey: PATIENT_APPOINTMENTS_QUERY_KEYS.root,
      });
      void queryClient.invalidateQueries({
        queryKey: PATIENT_ANALYTICS_QUERY_KEYS.root,
      });

      toast.success("Your appointment has been cancelled.", {
        id: "appointment-cancel-success",
      });
    },
    onError: (error, variables) => {
      if (error instanceof Error && error.message === "DUPLICATE_CANCEL_BLOCKED") {
        return;
      }

      // If appointment status changed (e.g., confirmed/paid in meantime), reconcile server truth immediately
      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: APPOINTMENT_QUERY_KEYS.detail(variables.appointmentId),
        });
        void queryClient.invalidateQueries({
          queryKey: PATIENT_APPOINTMENTS_QUERY_KEYS.root,
        });
        void queryClient.invalidateQueries({
          queryKey: PATIENT_ANALYTICS_QUERY_KEYS.root,
        });
        toast.error(
          "This appointment can no longer be cancelled because its status has changed.",
          { id: "appointment-cancel-conflict" }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to cancel this appointment right now. Please try again.";
      toast.error(message, { id: "appointment-cancel-error" });
    },
  });
}
