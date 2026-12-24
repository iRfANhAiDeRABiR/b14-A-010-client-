"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { queryDemoDoctorsCatalog } from "@/features/doctors/fixtures/demo-doctors-catalog";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type {
  DoctorFilters,
  DoctorSearchResponse,
} from "@/features/doctors/types/doctor.types";
import {
  getDoctorFilterFingerprint,
  normalizeDoctorFilters,
} from "@/features/doctors/utils/doctor-query.utils";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";
import { ApiClientError } from "@/lib/api";

export interface UseDoctorsOptions {
  enabled?: boolean;
}

export function useDoctors(
  rawFilters: DoctorFilters,
  options: UseDoctorsOptions = {}
) {
  const { enabled = true } = options;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const normalizedFilters = useMemo(
    () => normalizeDoctorFilters(rawFilters),
    [rawFilters]
  );

  const currentFingerprint = useMemo(
    () => getDoctorFilterFingerprint(normalizedFilters),
    [normalizedFilters]
  );

  const query = useQuery<DoctorSearchResponse>({
    queryKey: DOCTOR_QUERY_KEYS.list(normalizedFilters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoDoctorsCatalog(normalizedFilters));
      }

      return doctorService.searchDoctors(normalizedFilters, signal);
    },
    enabled,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (error instanceof ApiClientError) {
        if (error.isCanceled) {
          return false;
        }
        // Never retry client-side 4xx errors (e.g., 400 validation, 429 rate limit)
        if (error.status >= 400 && error.status < 500) {
          return false;
        }
      }
      return failureCount < 1;
    },
    // Keep previous page results ONLY when navigating pages/page-sizes under the exact
    // same filter + sort combination. Filter changes show fresh skeletons instead of stale matches.
    placeholderData: (previousData, previousQuery) => {
      if (!previousData || !previousQuery) {
        return undefined;
      }

      const prevKey = previousQuery.queryKey;
      const prevFilters =
        Array.isArray(prevKey) && prevKey.length >= 3
          ? (prevKey[2] as DoctorFilters | undefined)
          : undefined;

      if (!prevFilters) {
        return undefined;
      }

      return getDoctorFilterFingerprint(prevFilters) === currentFingerprint
        ? previousData
        : undefined;
    },
  });

  const doctors = query.data?.data ?? [];
  const meta = query.data?.meta ?? {
    page: normalizedFilters.page,
    limit: normalizedFilters.limit,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  return {
    ...query,
    filters: normalizedFilters,
    doctors,
    meta,
    isDemoPreview,
    isShowingPreviousPage: query.isPlaceholderData && query.isFetching,
  };
}
