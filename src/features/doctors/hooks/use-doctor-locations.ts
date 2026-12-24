"use client";

import { useQuery } from "@tanstack/react-query";

import { BANGLADESH_SEARCH_CITIES } from "@/constants/departments";
import { getDemoDoctorLocations } from "@/features/doctors/fixtures/demo-doctors-catalog";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UseDoctorLocationsOptions {
  enabled?: boolean;
}

export function useDoctorLocations(options: UseDoctorLocationsOptions = {}) {
  const { enabled = true } = options;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<string[]>({
    queryKey: DOCTOR_QUERY_KEYS.locations(),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoDoctorLocations());
      }

      return doctorService.getLocations(signal);
    },
    enabled,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  // Fall back to curated city list only for location filter selection options when
  // backend metadata hasn't responded yet (never fakes doctor results).
  const locations =
    query.data && query.data.length > 0
      ? query.data
      : [...BANGLADESH_SEARCH_CITIES];

  return {
    ...query,
    locations,
    isFromApi: Boolean(query.data && query.data.length > 0 && !isDemoPreview),
  };
}
