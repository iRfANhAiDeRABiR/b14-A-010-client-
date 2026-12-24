"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoRelatedDoctors } from "@/features/doctors/fixtures/demo-doctor-details";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UseRelatedDoctorsOptions {
  doctorId: string | undefined;
  limit?: number;
  enabled?: boolean;
}

export function useRelatedDoctors({
  doctorId,
  limit = 4,
  enabled = true,
}: UseRelatedDoctorsOptions) {
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PublicDoctor[]>({
    queryKey: DOCTOR_QUERY_KEYS.related(cleanId, limit),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoRelatedDoctors(cleanId, limit));
      }

      return doctorService.getRelatedDoctors(cleanId, limit, signal);
    },
    enabled: enabled && cleanId.length > 0,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    relatedDoctors: query.data ?? [],
    isDemoPreview,
  };
}
