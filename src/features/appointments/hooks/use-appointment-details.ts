"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { getDemoReservationById } from "@/features/appointments/fixtures/demo-bookings";
import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

const LIVE_DETAIL_POLL_MS = 8000;

export interface UseAppointmentDetailsOptions {
  enableLivePolling?: boolean;
  notifyStatusChanges?: boolean;
}

export function useAppointmentDetails(
  appointmentId: string | undefined,
  options: UseAppointmentDetailsOptions = {}
) {
  const { enableLivePolling = false, notifyStatusChanges = false } = options;
  const { user, isAuthenticated, role } = useAuth();
  const cleanId = appointmentId?.trim() ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && Boolean(user?.id);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const [isTabVisible, setIsTabVisible] = React.useState<boolean>(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );

  React.useEffect(() => {
    if (!enableLivePolling || typeof document === "undefined") {
      return;
    }
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [enableLivePolling]);

  const query = useQuery<AppointmentRecord, ApiClientError>({
    queryKey: APPOINTMENT_QUERY_KEYS.detail(cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const record = getDemoReservationById(cleanId);
        if (!record) {
          return Promise.reject(
            new ApiClientError({
              status: 404,
              code: "NOT_FOUND",
              message: "Appointment could not be found.",
            })
          );
        }
        return Promise.resolve(record);
      }

      return appointmentService.getAppointmentById(cleanId, signal);
    },
    enabled: isEligiblePatient && cleanId.length > 0,
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (!enableLivePolling || !isTabVisible || currentQuery.state.error) {
        return false;
      }
      const data = currentQuery.state.data;
      if (!data) {
        return false;
      }
      const isFinalState =
        data.appointmentStatus === "Cancelled" ||
        (data.appointmentStatus === "Completed" && Boolean(data.hasPrescription));
      return isFinalState ? false : LIVE_DETAIL_POLL_MS;
    },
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

  // Deduplicated live status-change feedback (never fires on initial load, never spams)
  const prevSnapshotRef = React.useRef<{
    id: string;
    appointmentStatus: string;
    consultationProgress: string;
    hasPrescription: boolean;
  } | null>(null);

  const currentData = query.data;

  React.useEffect(() => {
    if (!notifyStatusChanges || !currentData) {
      return;
    }

    const prev = prevSnapshotRef.current;
    const nextSnapshot = {
      id: currentData.id,
      appointmentStatus: currentData.appointmentStatus,
      consultationProgress: currentData.consultationProgress,
      hasPrescription: Boolean(currentData.hasPrescription),
    };

    prevSnapshotRef.current = nextSnapshot;

    if (!prev || prev.id !== nextSnapshot.id) {
      return;
    }

    if (
      prev.appointmentStatus !== "Confirmed" &&
      nextSnapshot.appointmentStatus === "Confirmed"
    ) {
      toast.success("Your appointment has been confirmed.", {
        id: `apt-status-confirmed-${currentData.id}`,
      });
    } else if (
      prev.consultationProgress !== "In-Progress" &&
      nextSnapshot.consultationProgress === "In-Progress"
    ) {
      toast.info("Your consultation has started.", {
        id: `apt-progress-inprogress-${currentData.id}`,
      });
    } else if (
      prev.appointmentStatus !== "Completed" &&
      nextSnapshot.appointmentStatus === "Completed"
    ) {
      toast.success("Your consultation has been completed.", {
        id: `apt-status-completed-${currentData.id}`,
      });
    } else if (
      prev.appointmentStatus !== "Cancelled" &&
      nextSnapshot.appointmentStatus === "Cancelled"
    ) {
      toast.info("This appointment has been cancelled.", {
        id: `apt-status-cancelled-${currentData.id}`,
      });
    }

    if (!prev.hasPrescription && nextSnapshot.hasPrescription) {
      toast.success("A prescription is now available.", {
        id: `apt-rx-ready-${currentData.id}`,
      });
    }
  }, [notifyStatusChanges, currentData]);

  const isNotFound =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 404;

  const isForbidden =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 403;

  return {
    ...query,
    appointment: currentData ?? null,
    isNotFound,
    isForbidden,
  };
}
