"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoReservationById } from "@/features/appointments/fixtures/demo-bookings";
import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAppointmentDetails(appointmentId: string | undefined) {
  const { user, isAuthenticated, role } = useAuth();
  const cleanId = appointmentId?.trim() ?? "";
  const isEligiblePatient = isAuthenticated && role === "patient" && Boolean(user?.id);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AppointmentRecord, ApiClientError>({
    queryKey: APPOINTMENT_QUERY_KEYS.detail(cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const record = getDemoReservationById(cleanId);
        if (!record) {
          return Promise.reject(
            new ApiClientError({
              status: 404,
              code: "NOT_FOUND",
              message: "Appointment reservation could not be found.",
            })
          );
        }
        return Promise.resolve(record);
      }

      return appointmentService.getAppointmentById(cleanId, signal);
    },
    enabled: isEligiblePatient && cleanId.length > 0,
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      if (isUnauthenticatedError(error)) {
        return false;
      }
      if (isApiClientError(error) && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const isNotFound =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 404;

  const isForbidden =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 403;

  return {
    ...query,
    appointment: query.data ?? null,
    isNotFound,
    isForbidden,
  };
}
