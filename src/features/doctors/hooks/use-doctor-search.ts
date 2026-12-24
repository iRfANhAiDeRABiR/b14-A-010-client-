"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";

import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

const DEFAULT_DEBOUNCE_MS = 350;

export interface UseDoctorSearchOptions {
  query: string;
  limit?: number;
  debounceMs?: number;
  enabled?: boolean;
}

export function useDoctorSearch({
  query,
  limit = 5,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  enabled = true,
}: UseDoctorSearchOptions) {
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      const clearId = window.setTimeout(() => setDebouncedQuery(""), 0);
      return () => window.clearTimeout(clearId);
    }

    const timerId = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, debounceMs);

    return () => window.clearTimeout(timerId);
  }, [query, debounceMs]);

  const shouldFetch = enabled && !isDemoPreview && debouncedQuery.length >= 2;

  const result = useQuery<PublicDoctor[]>({
    queryKey: DOCTOR_QUERY_KEYS.suggestions(debouncedQuery.toLowerCase()),
    queryFn: async ({ signal }) => {
      const response = await doctorService.searchDoctors(
        { search: debouncedQuery, limit },
        signal
      );
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: shouldFetch,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    ...result,
    debouncedQuery,
    suggestions: result.data ?? [],
  };
}
