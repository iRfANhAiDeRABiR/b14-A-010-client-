"use client";

import { useQuery } from "@tanstack/react-query";

import { availabilityService } from "@/features/appointments/services/availability.service";
import type {
  DoctorAvailabilityResponse,
  DoctorMonthlyAvailabilitySummary,
} from "@/features/appointments/types/availability.types";
import { isValidDateString } from "@/features/appointments/utils/availability.utils";
import {
  getDemoDoctorAvailability,
  getDemoMonthlyAvailability,
} from "@/features/doctors/fixtures/demo-doctor-details";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";
import type { ConsultationMode } from "@/types";

export const AVAILABILITY_QUERY_KEYS = {
  slots: (doctorId: string, date: string, mode?: ConsultationMode) =>
    ["doctor-availability", doctorId, date, mode ?? "any"] as const,
  monthly: (doctorId: string, month: string, mode?: ConsultationMode) =>
    ["doctor-availability-summary", doctorId, month, mode ?? "any"] as const,
};

export interface UseDoctorAvailabilityOptions {
  doctorId: string | undefined;
  date: string;
  mode?: ConsultationMode;
  enabled?: boolean;
}

export function useDoctorAvailability({
  doctorId,
  date,
  mode,
  enabled = true,
}: UseDoctorAvailabilityOptions) {
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const hasValidParams = cleanId.length > 0 && isValidDateString(date);

  const query = useQuery<DoctorAvailabilityResponse>({
    queryKey: AVAILABILITY_QUERY_KEYS.slots(cleanId, date, mode),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoDoctorAvailability(cleanId, date, mode));
      }

      return availabilityService.getDoctorAvailability(
        { doctorId: cleanId, date, mode },
        signal
      );
    },
    enabled: enabled && hasValidParams,
    staleTime: 30 * 1000,
    gcTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      if (isApiClientError(error)) {
        if (error.isCanceled || (error.status >= 400 && error.status < 500)) {
          return false;
        }
      }
      return failureCount < 1;
    },
  });

  return {
    ...query,
    slots: query.data?.data ?? [],
    nextAvailableDate: query.data?.meta?.nextAvailableDate ?? null,
    isDemoPreview,
  };
}

export function useDoctorMonthlyAvailability(params: {
  doctorId: string | undefined;
  month: string;
  mode?: ConsultationMode;
  enabled?: boolean;
}) {
  const { doctorId, month, mode, enabled = true } = params;
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<DoctorMonthlyAvailabilitySummary>({
    queryKey: AVAILABILITY_QUERY_KEYS.monthly(cleanId, month, mode),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoMonthlyAvailability(cleanId, month, mode));
      }

      return availabilityService.getMonthlyAvailabilitySummary(
        { doctorId: cleanId, month, mode },
        signal
      );
    },
    enabled: enabled && cleanId.length > 0 && /^\d{4}-\d{2}$/.test(month),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    availableDates: query.data?.availableDates ?? [],
    unavailableDates: query.data?.unavailableDates ?? [],
  };
}
