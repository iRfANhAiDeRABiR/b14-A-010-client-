"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { queryDemoPatientAppointments } from "@/features/appointments/fixtures/demo-bookings";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type {
  PatientAppointmentFilters,
  PatientAppointmentsResponse,
} from "@/features/appointments/types/appointment.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

const LIVE_POLL_INTERVAL_MS = 8000;

export const PATIENT_APPOINTMENTS_QUERY_KEYS = {
  root: ["patient-appointments"] as const,
  list: (userId: string, filters: PatientAppointmentFilters) =>
    ["patient-appointments", userId, filters] as const,
};

export interface UsePatientAppointmentsOptions {
  filters: PatientAppointmentFilters;
  enableLivePolling?: boolean;
}

export function usePatientAppointments({
  filters,
  enableLivePolling = true,
}: UsePatientAppointmentsOptions) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const [isTabVisible, setIsTabVisible] = React.useState<boolean>(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );

  React.useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const query = useQuery<PatientAppointmentsResponse, ApiClientError>({
    queryKey: PATIENT_APPOINTMENTS_QUERY_KEYS.list(userId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoPatientAppointments(filters));
      }

      return appointmentService.getPatientAppointments(filters, signal);
    },
    enabled: isEligiblePatient,
    placeholderData: keepPreviousData,
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (!enableLivePolling || !isTabVisible || currentQuery.state.error) {
        return false;
      }
      const items = currentQuery.state.data?.data ?? [];
      const hasActiveItems = items.some(
        (item) =>
          item.appointmentStatus === "Pending" ||
          item.appointmentStatus === "Confirmed"
      );
      return hasActiveItems ? LIVE_POLL_INTERVAL_MS : false;
    },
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

  return {
    ...query,
    appointments: query.data?.data ?? [],
    meta: query.data?.meta ?? {
      page: filters.page,
      limit: filters.limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
    counts: query.data?.counts ?? null,
    isDemoPreview,
  };
}
