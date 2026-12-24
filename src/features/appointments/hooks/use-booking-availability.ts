"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";

import { BOOKING_AVAILABILITY_POLL_INTERVAL_MS } from "@/constants/appointment";
import {
  AVAILABILITY_QUERY_KEYS,
  useDoctorMonthlyAvailability,
} from "@/features/appointments/hooks/use-doctor-availability";
import { availabilityService } from "@/features/appointments/services/availability.service";
import type {
  AppointmentSlot,
  DoctorAvailabilityResponse,
} from "@/features/appointments/types/availability.types";
import {
  getMonthStringFromDate,
  isValidDateString,
} from "@/features/appointments/utils/availability.utils";
import {
  getDemoDoctorAvailability,
  getDemoDoctorSlotById,
} from "@/features/doctors/fixtures/demo-doctor-details";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";
import type { ConsultationMode } from "@/types";

export const BOOKING_SLOT_QUERY_KEYS = {
  singleSlot: (doctorId: string, slotId: string) =>
    ["doctor-slot-detail", doctorId, slotId] as const,
};

/**
 * Resolves a preselected `?slotId=...` through the backend (never assumes today's date).
 */
export function usePreselectedSlot(params: {
  doctorId: string | undefined;
  slotId: string | null | undefined;
  enabled?: boolean;
}) {
  const { doctorId, slotId, enabled = true } = params;
  const cleanDoctorId = doctorId?.trim() ?? "";
  const cleanSlotId = slotId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AppointmentSlot, ApiClientError>({
    queryKey: BOOKING_SLOT_QUERY_KEYS.singleSlot(cleanDoctorId, cleanSlotId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const slot = getDemoDoctorSlotById(cleanDoctorId, cleanSlotId);
        if (!slot) {
          return Promise.reject(
            new ApiClientError({
              status: 404,
              code: "SLOT_UNAVAILABLE",
              message:
                "This appointment time is no longer available. Please choose another time.",
            })
          );
        }
        return Promise.resolve(slot);
      }

      return availabilityService.getDoctorSlotById(
        { doctorId: cleanDoctorId, slotId: cleanSlotId },
        signal
      );
    },
    enabled: enabled && cleanDoctorId.length > 0 && cleanSlotId.length > 0,
    staleTime: 15 * 1000,
    gcTime: 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    slot: query.data ?? null,
  };
}

export interface UseBookingAvailabilityOptions {
  doctorId: string | undefined;
  date: string;
  month?: string;
  mode?: ConsultationMode;
  enabled?: boolean;
  enablePolling?: boolean;
}

/**
 * Availability hook tuned for the active booking workflow:
 * - Short 20s staleTime & refetchOnWindowFocus
 * - Controlled 45s polling ONLY when actively on Step 1 & browser tab is visible
 * - Stops polling immediately when advancing past Step 1 or after reservation creation
 */
export function useBookingAvailability({
  doctorId,
  date,
  month,
  mode,
  enabled = true,
  enablePolling = false,
}: UseBookingAvailabilityOptions) {
  const cleanId = doctorId?.trim() ?? "";
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const hasValidParams = cleanId.length > 0 && isValidDateString(date);
  const resolvedMonth = month ?? getMonthStringFromDate(date);

  const [isTabVisible, setIsTabVisible] = React.useState<boolean>(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );

  React.useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const slotsQuery = useQuery<DoctorAvailabilityResponse>({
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
    staleTime: 20 * 1000,
    gcTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval:
      enabled && hasValidParams && enablePolling && isTabVisible
        ? BOOKING_AVAILABILITY_POLL_INTERVAL_MS
        : false,
    retry: (failureCount, error) => {
      if (isApiClientError(error)) {
        if (error.isCanceled || (error.status >= 400 && error.status < 500)) {
          return false;
        }
      }
      return failureCount < 1;
    },
  });

  const monthlyQuery = useDoctorMonthlyAvailability({
    doctorId: cleanId,
    month: resolvedMonth,
    mode,
    enabled: enabled && cleanId.length > 0,
  });

  return {
    slots: slotsQuery.data?.data ?? [],
    nextAvailableDate: slotsQuery.data?.meta?.nextAvailableDate ?? null,
    isLoadingSlots: slotsQuery.isPending,
    isFetchingSlots: slotsQuery.isFetching,
    isErrorSlots: slotsQuery.isError,
    refetchSlots: slotsQuery.refetch,
    availableDates: monthlyQuery.availableDates,
    unavailableDates: monthlyQuery.unavailableDates,
    isDemoPreview,
  };
}
