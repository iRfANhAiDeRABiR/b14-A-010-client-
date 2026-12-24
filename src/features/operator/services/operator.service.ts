import type { AxiosProgressEvent } from "axios";

import { api } from "@/lib/api";
import type {
  OperatorProfileRecord,
  OperatorProfileResponse,
  SubmitOperatorApplicationPayload,
  UploadedVerificationDocument,
  UploadVerificationDocumentResponse,
  VerificationDocumentCategory,
} from "@/features/operator/types/operator.types";

const OPERATOR_ENDPOINTS = {
  PROFILE: "/operator/profile",
  DOCUMENTS: "/operator/documents",
} as const;

export const operatorService = {
  async getOperatorProfile(
    signal?: AbortSignal
  ): Promise<OperatorProfileRecord> {
    const response = await api.get<OperatorProfileResponse>(
      OPERATOR_ENDPOINTS.PROFILE,
      { signal }
    );
    return response.data;
  },

  async submitApplication(
    payload: SubmitOperatorApplicationPayload
  ): Promise<OperatorProfileRecord> {
    // Strictly send user-entered professional fields; server derives operator ID
    // and enforces applicationStatus = "pending" and isVerified = false.
    const response = await api.put<
      OperatorProfileResponse,
      SubmitOperatorApplicationPayload
    >(OPERATOR_ENDPOINTS.PROFILE, payload);

    return response.data;
  },

  async uploadVerificationDocument(
    params: {
      file: File;
      category: VerificationDocumentCategory;
    },
    options?: {
      onUploadProgress?: (percent: number | null) => void;
      signal?: AbortSignal;
    }
  ): Promise<UploadedVerificationDocument> {
    const formData = new FormData();
    formData.append("document", params.file);
    formData.append("category", params.category);

    // Uploaded strictly to protected backend storage — NEVER sent to public ImgBB.
    const response = await api.postForm<UploadVerificationDocumentResponse>(
      OPERATOR_ENDPOINTS.DOCUMENTS,
      formData,
      {
        signal: options?.signal,
        timeout: 60_000,
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          if (!options?.onUploadProgress) {
            return;
          }
          if (progressEvent.total && progressEvent.total > 0) {
            const pct = Math.min(
              100,
              Math.round((progressEvent.loaded * 100) / progressEvent.total)
            );
            options.onUploadProgress(pct);
          } else {
            options.onUploadProgress(null);
          }
        },
      }
    );

    if (!response?.data?.id) {
      throw new Error("Invalid document upload confirmation received.");
    }

    return response.data;
  },
};
