"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { submitDemoReview } from "@/features/appointments/fixtures/demo-bookings";
import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { PATIENT_APPOINTMENTS_QUERY_KEYS } from "@/features/appointments/hooks/use-patient-appointments";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { PATIENT_ANALYTICS_QUERY_KEYS } from "@/features/patient/hooks/use-patient-analytics";
import { reviewService } from "@/features/reviews/services/review.service";
import type {
  SubmitReviewPayload,
  SubmittedPatientReview,
} from "@/features/reviews/types/review.types";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface SubmitReviewVariables {
  appointmentId: string;
  doctorId: string;
  payload: SubmitReviewPayload;
}

export function useSubmitReview() {
  const queryClient = useQueryClient();

  return useMutation<SubmittedPatientReview, unknown, SubmitReviewVariables>({
    retry: false,
    mutationFn: async ({ appointmentId, payload }) => {
      if (isDevelopmentDemoModeEnabled()) {
        return submitDemoReview(appointmentId, payload);
      }

      return reviewService.submitAppointmentReview(appointmentId, payload);
    },
    onSuccess: (review, variables) => {
      // Update single appointment detail cache immediately
      queryClient.setQueryData<AppointmentRecord>(
        APPOINTMENT_QUERY_KEYS.detail(variables.appointmentId),
        (current) =>
          current
            ? {
                ...current,
                hasReview: true,
                canReview: false,
                review: {
                  id: review.id,
                  rating: review.rating,
                  comment: review.comment,
                  createdAt: review.createdAt,
                },
              }
            : current
      );

      void queryClient.invalidateQueries({
        queryKey: PATIENT_APPOINTMENTS_QUERY_KEYS.root,
      });
      void queryClient.invalidateQueries({
        queryKey: PATIENT_ANALYTICS_QUERY_KEYS.root,
      });
      void queryClient.invalidateQueries({
        queryKey: DOCTOR_QUERY_KEYS.detail(variables.doctorId),
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctor-reviews", variables.doctorId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctors"],
      });

      toast.success("Thank you for sharing your feedback.", {
        id: "review-submit-success",
      });
    },
    onError: (error, variables) => {
      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: APPOINTMENT_QUERY_KEYS.detail(variables.appointmentId),
        });
        toast.info("You have already submitted a review for this consultation.", {
          id: "review-duplicate-info",
        });
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to submit your review right now. Please try again.";
      toast.error(message, { id: "review-submit-error" });
    },
  });
}
