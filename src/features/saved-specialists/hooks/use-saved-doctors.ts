"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { savedDoctorService } from "@/features/saved-specialists/services/saved-doctor.service";
import type { SavedSpecialistRecord } from "@/features/saved-specialists/types/saved-specialist.types";
import { isApiClientError } from "@/lib/api";

export const SAVED_SPECIALISTS_ROOT_KEY = ["saved-specialists"] as const;

export function savedSpecialistsQueryKey(userId: string) {
  return [...SAVED_SPECIALISTS_ROOT_KEY, userId] as const;
}

export interface UseSavedDoctorsOptions {
  enabled?: boolean;
}

/**
 * Fetches the authenticated patient's saved specialist list once and shares it
 * across all DoctorCards, DoctorListCards, profiles, and the Saved Specialists page.
 * Never issues per-card wishlist API requests and stays account-isolated by userId.
 */
export function useSavedDoctors(options: UseSavedDoctorsOptions = {}) {
  const { enabled = true } = options;
  const { user, isAuthenticated, isLoading: isAuthLoading, role } = useAuth();

  const userId = user?.id ?? "";
  const isEligiblePatient = isAuthenticated && role === "patient" && userId.length > 0;

  const query = useQuery<SavedSpecialistRecord[]>({
    queryKey: isEligiblePatient
      ? savedSpecialistsQueryKey(userId)
      : [...SAVED_SPECIALISTS_ROOT_KEY, "anonymous"],
    queryFn: ({ signal }) => savedDoctorService.getSavedSpecialists(signal),
    enabled: enabled && isEligiblePatient,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (isUnauthenticatedError(error)) {
        return false;
      }
      if (isApiClientError(error) && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const savedDoctors = React.useMemo(
    () => (isEligiblePatient ? (query.data ?? []) : []),
    [isEligiblePatient, query.data]
  );

  const savedIdSet = React.useMemo(
    () => new Set(savedDoctors.map((doc) => doc.id)),
    [savedDoctors]
  );

  const isDoctorSaved = React.useCallback(
    (doctorId: string): boolean => savedIdSet.has(doctorId),
    [savedIdSet]
  );

  return {
    ...query,
    savedDoctors,
    savedIdSet,
    count: savedDoctors.length,
    isDoctorSaved,
    isEligiblePatient,
    isAuthLoading,
    isLoadingList: isAuthLoading || (isEligiblePatient && query.isPending),
  };
}
