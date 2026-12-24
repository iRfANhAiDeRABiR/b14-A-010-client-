"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  AUTH_QUERY_KEY,
  isUnauthenticatedError,
} from "@/features/auth/utils/auth.utils";
import { operatorService } from "@/features/operator/services/operator.service";
import type {
  OperatorProfileRecord,
  SubmitOperatorApplicationPayload,
  UploadedVerificationDocument,
  VerificationDocumentCategory,
} from "@/features/operator/types/operator.types";
import { getDemoOperatorProfile } from "@/features/schedule/fixtures/demo-schedule";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_PROFILE_ROOT_KEY = ["operator-profile"] as const;

export function operatorProfileQueryKey(userId: string) {
  return [...OPERATOR_PROFILE_ROOT_KEY, userId] as const;
}

export function createEmptyOperatorProfile(): OperatorProfileRecord {
  return {
    applicationStatus: "not_submitted",
    isVerified: false,
    rejectionReason: null,
    professionalTitle: "",
    departmentId: "",
    specialization: "",
    experience: 0,
    registrationNumber: "",
    biography: "",
    medicalConditions: [],
    qualifications: [],
    clinicId: null,
    clinicName: null,
    clinicAddress: "",
    city: "",
    consultationFee: 0,
    consultationModes: ["In-Person", "Online"],
    documents: [],
  };
}

export function useOperatorProfile() {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator = isAuthenticated && role === "operator" && userId.length > 0;

  const query = useQuery<OperatorProfileRecord>({
    queryKey: isOperator
      ? operatorProfileQueryKey(userId)
      : [...OPERATOR_PROFILE_ROOT_KEY, "anon"],
    queryFn: async ({ signal }) => {
      try {
        return await operatorService.getOperatorProfile(signal);
      } catch (error) {
        if (isDevelopmentDemoModeEnabled()) {
          return getDemoOperatorProfile();
        }
        // 404 means this operator has not submitted an initial professional application yet
        if (isApiClientError(error) && error.status === 404) {
          return createEmptyOperatorProfile();
        }
        throw error;
      }
    },
    enabled: isOperator,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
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

  return {
    ...query,
    operatorProfile: query.data ?? null,
  };
}

export function useSubmitDoctorApplication() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? "";

  return useMutation<
    OperatorProfileRecord,
    unknown,
    SubmitOperatorApplicationPayload
  >({
    retry: false,
    mutationFn: (payload) => operatorService.submitApplication(payload),
    onSuccess: (updatedRecord) => {
      if (userId) {
        queryClient.setQueryData<OperatorProfileRecord>(
          operatorProfileQueryKey(userId),
          updatedRecord
        );
      }

      // Update auth verificationStatus to match server-returned state (never client-forced verified)
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, (current) => {
        if (!current) {
          return current;
        }
        const nextStatus =
          updatedRecord.applicationStatus === "pending"
            ? "Pending"
            : updatedRecord.applicationStatus === "approved"
              ? "Approved"
              : updatedRecord.applicationStatus === "rejected"
                ? "Rejected"
                : current.verificationStatus;

        return {
          ...current,
          verificationStatus: updatedRecord.isVerified
            ? "Verified"
            : nextStatus,
        };
      });

      toast.success(
        "Your professional application has been submitted for administrator review.",
        { id: "operator-application-submitted" }
      );
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to submit your professional application right now. Please try again.";
      toast.error(message, { id: "operator-application-error" });
    },
  });
}

export function useUploadVerificationDocument() {
  const [progress, setProgress] = React.useState<number | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const mutation = useMutation<
    UploadedVerificationDocument,
    unknown,
    { file: File; category: VerificationDocumentCategory }
  >({
    retry: false,
    mutationFn: async (params) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setProgress(0);

      return operatorService.uploadVerificationDocument(params, {
        signal: controller.signal,
        onUploadProgress: (pct) => setProgress(pct),
      });
    },
    onSuccess: () => {
      toast.success("Verification document uploaded securely.", {
        id: "operator-doc-upload-success",
      });
    },
    onError: (error) => {
      if (isApiClientError(error) && error.isCanceled) {
        toast.info("Document upload cancelled.", {
          id: "operator-doc-upload-cancel",
        });
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to upload document right now. Please try again.";
      toast.error(message, { id: "operator-doc-upload-error" });
    },
    onSettled: () => {
      abortRef.current = null;
      setProgress(null);
    },
  });

  const cancelUpload = React.useCallback(() => {
    abortRef.current?.abort();
  }, []);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    ...mutation,
    progress,
    cancelUpload,
  };
}
