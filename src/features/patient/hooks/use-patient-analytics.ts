"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoPatientAnalytics } from "@/features/appointments/fixtures/demo-bookings";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { patientService } from "@/features/patient/services/patient.service";
import type { PatientAnalyticsSummary } from "@/features/patient/types/patient.types";
import { useSavedDoctors } from "@/features/saved-specialists/hooks/use-saved-doctors";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const PATIENT_ANALYTICS_QUERY_KEYS = {
  root: ["patient-analytics"] as const,
  byUser: (userId: string) => ["patient-analytics", userId] as const,
};

export function usePatientAnalytics() {
  const { user, isAuthenticated, role } = useAuth();
  const { count: savedCount } = useSavedDoctors();
  const userId = user?.id ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PatientAnalyticsSummary, ApiClientError>({
    queryKey: PATIENT_ANALYTICS_QUERY_KEYS.byUser(userId || "anon"),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoPatientAnalytics(savedCount));
      }

      return patientService.getPatientAnalytics(signal);
    },
    enabled: isEligiblePatient,
    staleTime: 30 * 1000,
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

  return {
    ...query,
    analytics: query.data ?? null,
    isDemoPreview,
  };
}
