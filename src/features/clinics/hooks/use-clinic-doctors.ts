"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { CLINIC_QUERY_KEYS } from "@/features/clinics/hooks/use-clinics";
import { queryDemoDoctorsCatalog } from "@/features/doctors/fixtures/demo-doctors-catalog";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { DoctorSearchResponse } from "@/features/doctors/types/doctor.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UseClinicDoctorsOptions {
  clinicId: string | undefined;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

export function useClinicDoctors({
  clinicId,
  page = 1,
  limit = 8,
  enabled = true,
}: UseClinicDoctorsOptions) {
  const cleanId = clinicId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<DoctorSearchResponse>({
    queryKey: CLINIC_QUERY_KEYS.doctors(cleanId, page, limit),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(
          queryDemoDoctorsCatalog({
            clinicId: cleanId,
            sort: "rating",
            page,
            limit,
          })
        );
      }

      return doctorService.searchDoctors(
        {
          clinicId: cleanId,
          sort: "rating",
          page,
          limit,
        },
        signal
      );
    },
    enabled: enabled && cleanId.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    doctors: query.data?.data ?? [],
    meta: query.data?.meta ?? {
      page,
      limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}
