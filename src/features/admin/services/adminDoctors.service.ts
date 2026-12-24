import { api, apiClient, ApiClientError } from "@/lib/api";
import type {
  AdminDoctorDetailResponse,
  AdminDoctorFilters,
  AdminDoctorsResponse,
  ApproveDoctorPayload,
  DoctorReviewDetails,
  RejectDoctorPayload,
  VerifyDoctorPayload,
} from "@/features/admin/types/admin.types";

const ADMIN_DOCTOR_ENDPOINTS = {
  ROOT: "/admin/doctors",
  DETAIL: (doctorId: string) =>
    `/admin/doctors/${encodeURIComponent(doctorId)}`,
  APPROVE: (doctorId: string) =>
    `/admin/doctors/${encodeURIComponent(doctorId)}/approve`,
  REJECT: (doctorId: string) =>
    `/admin/doctors/${encodeURIComponent(doctorId)}/reject`,
  VERIFY: (doctorId: string) =>
    `/admin/doctors/${encodeURIComponent(doctorId)}/verify`,
  DOCUMENT: (doctorId: string, documentId: string) =>
    `/admin/doctors/${encodeURIComponent(doctorId)}/documents/${encodeURIComponent(documentId)}`,
} as const;

const SAFE_CREDENTIAL_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

export interface CredentialBlobResult {
  blob: Blob;
  mimeType: string;
  filename: string;
}

export const adminDoctorsService = {
  async getDoctors(
    filters: AdminDoctorFilters,
    signal?: AbortSignal
  ): Promise<AdminDoctorsResponse> {
    const params: Record<string, string | number | boolean> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.tab && filters.tab !== "all") {
      params.applicationStatus = filters.tab;
    }
    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.departmentId?.trim()) {
      params.departmentId = filters.departmentId.trim();
    }
    if (filters.verification === "verified") {
      params.isVerified = true;
    } else if (filters.verification === "unverified") {
      params.isVerified = false;
    }
    if (filters.accountStatus && filters.accountStatus !== "all") {
      params.accountStatus = filters.accountStatus;
    }

    return api.get<AdminDoctorsResponse>(ADMIN_DOCTOR_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async getDoctorDetails(
    doctorId: string,
    signal?: AbortSignal
  ): Promise<DoctorReviewDetails> {
    const response = await api.get<AdminDoctorDetailResponse>(
      ADMIN_DOCTOR_ENDPOINTS.DETAIL(doctorId),
      { signal }
    );
    return response.data;
  },

  async approveDoctor(
    doctorId: string,
    payload: ApproveDoctorPayload,
    signal?: AbortSignal
  ): Promise<DoctorReviewDetails> {
    const response = await api.patch<
      AdminDoctorDetailResponse,
      ApproveDoctorPayload
    >(
      ADMIN_DOCTOR_ENDPOINTS.APPROVE(doctorId),
      { reviewedChecklist: payload.reviewedChecklist },
      { signal }
    );
    return response.data;
  },

  async rejectDoctor(
    doctorId: string,
    payload: RejectDoctorPayload,
    signal?: AbortSignal
  ): Promise<DoctorReviewDetails> {
    const response = await api.patch<
      AdminDoctorDetailResponse,
      RejectDoctorPayload
    >(
      ADMIN_DOCTOR_ENDPOINTS.REJECT(doctorId),
      { reason: payload.reason.trim() },
      { signal }
    );
    return response.data;
  },

  async verifyDoctor(
    doctorId: string,
    payload: VerifyDoctorPayload,
    signal?: AbortSignal
  ): Promise<DoctorReviewDetails> {
    const cleanPayload: VerifyDoctorPayload = {
      isVerified: payload.isVerified,
      ...(payload.reason?.trim() ? { reason: payload.reason.trim() } : {}),
    };
    const response = await api.patch<
      AdminDoctorDetailResponse,
      VerifyDoctorPayload
    >(ADMIN_DOCTOR_ENDPOINTS.VERIFY(doctorId), cleanPayload, { signal });
    return response.data;
  },

  /**
   * Fetches private medical credential binary safely with HttpOnly authentication.
   * Rejects unsafe HTML/SVG MIME types to prevent XSS inside administrator preview dialogs.
   */
  async fetchCredentialDocument(
    doctorId: string,
    documentId: string,
    fallbackFilename: string,
    signal?: AbortSignal
  ): Promise<CredentialBlobResult> {
    const response = await apiClient.get<Blob>(
      ADMIN_DOCTOR_ENDPOINTS.DOCUMENT(doctorId, documentId),
      {
        signal,
        responseType: "blob",
        headers: {
          Accept: "application/pdf,image/jpeg,image/png",
        },
      }
    );

    const contentTypeHeader = String(
      response.headers["content-type"] || response.data.type || ""
    )
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!SAFE_CREDENTIAL_MIME_TYPES.has(contentTypeHeader)) {
      throw new ApiClientError({
        status: 415,
        code: "UNSUPPORTED_DOCUMENT_TYPE",
        message:
          "This document format is not supported for secure credential preview (only PDF, JPEG, or PNG are allowed).",
      });
    }

    return {
      blob: response.data,
      mimeType: contentTypeHeader,
      filename: fallbackFilename,
    };
  },
};
