"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoClinicById } from "@/features/clinics/fixtures/demo-clinics";
import { CLINIC_QUERY_KEYS } from "@/features/clinics/hooks/use-clinics";
import { clinicService } from "@/features/clinics/services/clinic.service";
import type { PublicClinic } from "@/features/clinics/types/clinic.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useClinicDetails(clinicId: string | undefined) {
  const cleanId = clinicId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PublicClinic, ApiClientError>({
    queryKey: CLINIC_QUERY_KEYS.detail(cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const clinic = getDemoClinicById(cleanId);
        if (!clinic) {
          return Promise.reject(
            new ApiClientError({
              status: 404,
              message: "Clinic not found",
              code: "NOT_FOUND",
            })
          );
        }
        return Promise.resolve(clinic);
      }

      return clinicService.getClinicById(cleanId, signal);
    },
    enabled: cleanId.length > 0,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (isApiClientError(error)) {
        if (error.isCanceled || (error.status >= 400 && error.status < 500)) {
          return false;
        }
      }
      return failureCount < 1;
    },
  });

  const isNotFound =
    query.isError &&
    isApiClientError(query.error) &&
    (query.error.status === 404 || query.error.status === 410);

  return {
    ...query,
    clinic: query.data ?? null,
    isNotFound,
    isDemoPreview,
  };
}
