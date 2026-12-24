"use client";

import { useQuery } from "@tanstack/react-query";

import { DEMO_FEATURED_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type {
  DoctorFilters,
  DoctorReviewSortOption,
  PublicDoctor,
} from "@/features/doctors/types/doctor.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const DOCTOR_QUERY_KEYS = {
  all: ["doctors"] as const,
  featured: (limit: number) => ["doctors", "featured", limit] as const,
  list: (filters: DoctorFilters) => ["doctors", "list", filters] as const,
  detail: (doctorId: string) => ["doctors", "detail", doctorId] as const,
  reviews: (
    doctorId: string,
    page: number,
    limit: number,
    sort: DoctorReviewSortOption
  ) => ["doctors", "reviews", doctorId, { page, limit, sort }] as const,
  related: (doctorId: string, limit: number) =>
    ["doctors", "related", doctorId, limit] as const,
  suggestions: (query: string) => ["doctors", "suggestions", query] as const,
  locations: () => ["doctors", "locations"] as const,
};

export interface UseFeaturedDoctorsOptions {
  limit?: number;
  enabled?: boolean;
}

export function useFeaturedDoctors(options: UseFeaturedDoctorsOptions = {}) {
  const { limit = 4, enabled = true } = options;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PublicDoctor[]>({
    queryKey: DOCTOR_QUERY_KEYS.featured(limit),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(DEMO_FEATURED_DOCTORS.slice(0, limit));
      }

      return doctorService.getFeaturedDoctors(limit, signal);
    },
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    doctors: query.data ?? [],
    isDemoPreview,
  };
}
