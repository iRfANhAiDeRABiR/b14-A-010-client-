"use client";

import { useQuery } from "@tanstack/react-query";

import { getDemoDoctorSuggestions } from "@/features/doctors/fixtures/demo-doctors-catalog";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { DoctorSuggestionsData } from "@/features/doctors/types/doctor.types";
import { useDebounce } from "@/hooks/use-debounce";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

const EMPTY_SUGGESTIONS: DoctorSuggestionsData = {
  departments: [],
  doctors: [],
  conditions: [],
};

export interface UseDoctorSuggestionsOptions {
  query: string;
  limit?: number;
  debounceMs?: number;
  enabled?: boolean;
}

export function useDoctorSuggestions({
  query,
  limit = 6,
  debounceMs = 350,
  enabled = true,
}: UseDoctorSuggestionsOptions) {
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const debouncedRaw = useDebounce(query, debounceMs);
  const debouncedQuery = debouncedRaw.trim();

  const shouldRun = enabled && debouncedQuery.length >= 2;

  const result = useQuery<DoctorSuggestionsData>({
    queryKey: [
      ...DOCTOR_QUERY_KEYS.suggestions(debouncedQuery.toLowerCase()),
      limit,
    ],
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoDoctorSuggestions(debouncedQuery, limit));
      }

      return doctorService.getSuggestions(debouncedQuery, limit, signal);
    },
    enabled: shouldRun,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const data = shouldRun ? (result.data ?? EMPTY_SUGGESTIONS) : EMPTY_SUGGESTIONS;
  const totalCount =
    data.departments.length + data.doctors.length + data.conditions.length;

  return {
    ...result,
    debouncedQuery,
    suggestions: data,
    hasSuggestions: totalCount > 0,
    isLoadingSuggestions: shouldRun && result.isFetching,
  };
}
