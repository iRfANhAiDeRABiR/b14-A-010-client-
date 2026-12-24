"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createDemoReservation } from "@/features/appointments/fixtures/demo-bookings";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type {
  AppointmentRecord,
  CreateAppointmentPayload,
} from "@/features/appointments/types/appointment.types";
import {
  isBookingConflictError,
  mapBookingMutationErrorMessage,
} from "@/features/appointments/utils/booking.utils";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const APPOINTMENT_QUERY_KEYS = {
  all: ["appointments"] as const,
  detail: (appointmentId: string) =>
    ["appointment-detail", appointmentId] as const,
};

export interface CreateAppointmentVariables {
  payload: CreateAppointmentPayload;
  idempotencyKey: string;
  doctorId: string;
}

/**
 * Reserves an appointment slot through `POST /api/appointments` with `Idempotency-Key`.
 * - Never optimistically marks a slot as booked before backend confirmation.
 * - Never automatically retries uncertain failures (`retry: false`).
 * - Blocks concurrent duplicate clicks via an internal in-flight ref lock.
 */
export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  const mutation = useMutation<
    AppointmentRecord,
    unknown,
    CreateAppointmentVariables
  >({
    retry: false,
    mutationFn: async ({ payload, idempotencyKey }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_SUBMISSION_BLOCKED"));
      }

      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return createDemoReservation(payload, idempotencyKey);
        }

        return await appointmentService.createAppointment(payload, {
          idempotencyKey,
        });
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (appointment, variables) => {
      queryClient.setQueryData<AppointmentRecord>(
        APPOINTMENT_QUERY_KEYS.detail(appointment.id),
        appointment
      );

      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability", variables.doctorId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability-summary", variables.doctorId],
      });
      void queryClient.invalidateQueries({
        queryKey: APPOINTMENT_QUERY_KEYS.all,
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-analytics"],
      });

      toast.success(
        "Appointment time reserved. Complete payment before the hold expires to confirm your booking.",
        { id: "appointment-reserved-success" }
      );
    },
    onError: (error, variables) => {
      if (error instanceof Error && error.message === "DUPLICATE_SUBMISSION_BLOCKED") {
        return;
      }

      if (isBookingConflictError(error)) {
        void queryClient.invalidateQueries({
          queryKey: ["doctor-availability", variables.doctorId],
        });
        void queryClient.invalidateQueries({
          queryKey: ["doctor-availability-summary", variables.doctorId],
        });
      }

      toast.error(mapBookingMutationErrorMessage(error), {
        id: "appointment-create-error",
      });
    },
  });

  return mutation;
}
