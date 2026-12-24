import { api } from "@/lib/api";
import type {
  SubmitReviewPayload,
  SubmitReviewResponse,
  SubmittedPatientReview,
} from "@/features/reviews/types/review.types";

const REVIEW_ENDPOINTS = {
  SUBMIT: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/review`,
} as const;

export const reviewService = {
  async submitAppointmentReview(
    appointmentId: string,
    payload: SubmitReviewPayload,
    signal?: AbortSignal
  ): Promise<SubmittedPatientReview> {
    const cleanBody: SubmitReviewPayload = {
      rating: payload.rating,
      ...(payload.comment?.trim() ? { comment: payload.comment.trim() } : {}),
    };

    const response = await api.post<SubmitReviewResponse, SubmitReviewPayload>(
      REVIEW_ENDPOINTS.SUBMIT(appointmentId),
      cleanBody,
      { signal }
    );

    return response.data;
  },
};
