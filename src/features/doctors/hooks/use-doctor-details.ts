"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoDoctorDetail } from "@/features/doctors/fixtures/demo-doctor-details";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useDoctorDetails(doctorId: string | undefined) {
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<DoctorDetail, ApiClientError>({
    queryKey: DOCTOR_QUERY_KEYS.detail(cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const demoDoctor = getDemoDoctorDetail(cleanId);
        if (!demoDoctor) {
          return Promise.reject(
            new ApiClientError({
              status: 404,
              message: "Specialist not found",
              code: "NOT_FOUND",
            })
          );
        }
        return Promise.resolve(demoDoctor);
      }

      return doctorService.getDoctorById(cleanId, signal);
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
    doctor: query.data ?? null,
    isNotFound,
    isDemoPreview,
  };
}
