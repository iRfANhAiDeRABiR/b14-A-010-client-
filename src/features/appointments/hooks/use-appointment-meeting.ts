"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { getDemoAppointmentMeeting } from "@/features/appointments/fixtures/demo-bookings";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentMeetingAccess } from "@/features/appointments/types/appointment.types";
import { isSafeMeetingUrl } from "@/features/appointments/utils/appointment-filters.utils";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAppointmentMeeting() {
  return useMutation<AppointmentMeetingAccess, unknown, string>({
    retry: false,
    mutationFn: async (appointmentId) => {
      if (isDevelopmentDemoModeEnabled()) {
        return getDemoAppointmentMeeting(appointmentId);
      }
      return appointmentService.getAppointmentMeeting(appointmentId);
    },
    onSuccess: (access) => {
      if (access.available && isSafeMeetingUrl(access.meetingUrl)) {
        window.open(access.meetingUrl!, "_blank", "noopener,noreferrer");
        return;
      }

      toast.info(
        access.message ||
          "The consultation link is not available yet. Please check back near your appointment time.",
        { id: "appointment-meeting-info" }
      );
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to verify online consultation access right now.";
      toast.error(message, { id: "appointment-meeting-error" });
    },
  });
}
