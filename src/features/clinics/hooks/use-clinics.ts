"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { queryDemoClinics } from "@/features/clinics/fixtures/demo-clinics";
import { clinicService } from "@/features/clinics/services/clinic.service";
import type {
  ClinicFilters,
  ClinicsListResponse,
} from "@/features/clinics/types/clinic.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const CLINIC_QUERY_KEYS = {
  all: ["clinics"] as const,
  list: (filters: ClinicFilters) => ["clinics", "list", filters] as const,
  detail: (clinicId: string) => ["clinics", "detail", clinicId] as const,
  doctors: (clinicId: string, page: number, limit: number) =>
    ["clinics", "doctors", clinicId, { page, limit }] as const,
};

export function useClinics(filters: ClinicFilters) {
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<ClinicsListResponse>({
    queryKey: CLINIC_QUERY_KEYS.list(filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoClinics(filters));
      }

      return clinicService.getClinics(filters, signal);
    },
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    clinics: query.data?.data ?? [],
    meta: query.data?.meta ?? {
      page: filters.page,
      limit: filters.limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
    isDemoPreview,
  };
}
