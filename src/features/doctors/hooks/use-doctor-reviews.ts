"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getDemoDoctorReviews } from "@/features/doctors/fixtures/demo-doctor-details";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type {
  DoctorReviewSortOption,
  DoctorReviewsResponse,
} from "@/features/doctors/types/doctor.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UseDoctorReviewsOptions {
  doctorId: string | undefined;
  page?: number;
  limit?: number;
  sort?: DoctorReviewSortOption;
  enabled?: boolean;
}

export function useDoctorReviews({
  doctorId,
  page = 1,
  limit = 5,
  sort = "recent",
  enabled = true,
}: UseDoctorReviewsOptions) {
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<DoctorReviewsResponse>({
    queryKey: DOCTOR_QUERY_KEYS.reviews(cleanId, page, limit, sort),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoDoctorReviews(cleanId, page, limit, sort));
      }

      return doctorService.getDoctorReviews(
        cleanId,
        { page, limit, sort },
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
    reviews: query.data?.data ?? [],
    summary: query.data?.summary ?? null,
    meta: query.data?.meta ?? {
      page,
      limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
    isDemoPreview,
  };
}
