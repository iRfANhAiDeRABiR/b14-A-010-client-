"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { AppointmentMeetingAccess } from "@/features/appointments/types/appointment.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  getDemoOperatorMeeting,
  updateDemoAttendance,
  updateDemoConsultationProgress,
} from "@/features/consultations/fixtures/demo-consultations";
import { OPERATOR_QUEUE_QUERY_KEYS } from "@/features/consultations/hooks/use-operator-appointments";
import { consultationService } from "@/features/consultations/services/consultation.service";
import type {
  OperatorConsultationDetail,
  UpdateAttendancePayload,
  UpdateConsultationProgressPayload,
} from "@/features/consultations/types/consultation.types";
import { isSafeHttpsMeetingUrl } from "@/features/consultations/utils/consultation-eligibility.utils";
import { OPERATOR_SCHEDULE_QUERY_KEYS } from "@/features/schedule/hooks/use-operator-slots";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useUpdateAttendance(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const inFlightRef = React.useRef(false);

  return useMutation<
    OperatorConsultationDetail,
    unknown,
    UpdateAttendancePayload
  >({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_ATTENDANCE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoAttendance(appointmentId, payload);
        }

        return await consultationService.updateAttendance(appointmentId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (user?.id) {
        queryClient.setQueryData(
          OPERATOR_QUEUE_QUERY_KEYS.detail(user.id, appointmentId),
          updated
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.summaryRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["appointment-detail"],
      });

      toast.success(
        updated.attendance === "Present"
          ? "Patient marked as present."
          : "Patient marked as absent.",
        { id: `attendance-update-${appointmentId}` }
      );
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_ATTENDANCE_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.summaryRoot,
        });
        toast.error(
          error.message ||
            "The consultation was updated from another session. Latest status refreshed.",
          { id: `attendance-conflict-${appointmentId}` }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to save attendance update right now. Please try again.";
      toast.error(message, { id: `attendance-error-${appointmentId}` });
    },
  });
}

export function useUpdateConsultationProgress(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const inFlightRef = React.useRef(false);

  return useMutation<
    OperatorConsultationDetail,
    unknown,
    UpdateConsultationProgressPayload
  >({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_PROGRESS_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoConsultationProgress(appointmentId, payload);
        }

        return await consultationService.updateProgress(appointmentId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated, variables) => {
      if (user?.id) {
        queryClient.setQueryData(
          OPERATOR_QUEUE_QUERY_KEYS.detail(user.id, appointmentId),
          updated
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.summaryRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.summaryRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["appointment-detail"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-analytics"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["operator-analytics"],
      });

      toast.success(
        variables.consultationProgress === "In-Progress"
          ? "Consultation started successfully."
          : "Consultation marked as completed.",
        { id: `progress-update-${appointmentId}` }
      );
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_PROGRESS_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_QUEUE_QUERY_KEYS.summaryRoot,
        });
        toast.error(
          error.message ||
            "This consultation was already updated. Please review the latest status.",
          { id: `progress-conflict-${appointmentId}` }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to update consultation status. Please try again.";
      toast.error(message, { id: `progress-error-${appointmentId}` });
    },
  });
}

export function useConsultationMeeting(appointmentId: string) {
  return useMutation<AppointmentMeetingAccess, unknown, void>({
    retry: false,
    mutationFn: async () => {
      if (isDevelopmentDemoModeEnabled()) {
        return getDemoOperatorMeeting(appointmentId);
      }
      return consultationService.getConsultationMeeting(appointmentId);
    },
    onSuccess: (access) => {
      if (!access.available || !access.meetingUrl) {
        toast.info(
          access.message ||
            "No live video room is available for this appointment right now.",
          { id: `operator-meeting-info-${appointmentId}` }
        );
        return;
      }

      if (!isSafeHttpsMeetingUrl(access.meetingUrl)) {
        toast.error(
          "The returned meeting link could not be verified as secure HTTPS.",
          { id: `operator-meeting-unsafe-${appointmentId}` }
        );
        return;
      }

      if (typeof window !== "undefined") {
        window.open(access.meetingUrl, "_blank", "noopener,noreferrer");
      }
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to open the online consultation room right now.";
      toast.error(message, { id: `operator-meeting-error-${appointmentId}` });
    },
  });
}
