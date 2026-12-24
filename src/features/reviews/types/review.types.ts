import type { ApiResponse } from "@/types";

export interface SubmitReviewPayload {
  rating: number;
  comment?: string;
}

export interface SubmittedPatientReview {
  id: string;
  appointmentId: string;
  doctorId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export type SubmitReviewResponse = ApiResponse<SubmittedPatientReview>;
