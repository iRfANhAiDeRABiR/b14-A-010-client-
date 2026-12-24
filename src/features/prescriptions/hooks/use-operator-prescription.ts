"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import {
  getDemoOperatorPrescription,
  issueDemoPrescription,
  saveDemoPrescriptionDraft,
} from "@/features/consultations/fixtures/demo-consultations";
import { OPERATOR_QUEUE_QUERY_KEYS } from "@/features/consultations/hooks/use-operator-appointments";
import { PRESCRIPTION_QUERY_KEYS } from "@/features/prescriptions/hooks/use-prescription";
import { prescriptionService } from "@/features/prescriptions/services/prescription.service";
import type {
  PrescriptionPayload,
  PrescriptionRecord,
} from "@/features/prescriptions/types/prescription.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_PRESCRIPTION_QUERY_KEYS = {
  root: ["operator-prescription"] as const,
  detail: (userId: string, appointmentId: string) =>
    ["operator-prescription", userId, appointmentId] as const,
};

export function useOperatorPrescription(
  appointmentId: string | undefined,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = appointmentId?.trim() ?? "";
  const isOperator =
    enabled &&
    isAuthenticated &&
    role === "operator" &&
    Boolean(userId) &&
    Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PrescriptionRecord | null, ApiClientError>({
    queryKey: OPERATOR_PRESCRIPTION_QUERY_KEYS.detail(userId || "anon", cleanId),
    queryFn: async ({ signal }) => {
      if (isDemoPreview) {
        return getDemoOperatorPrescription(cleanId);
      }

      try {
        return await prescriptionService.getPrescription(cleanId, signal);
      } catch (error) {
        if (isApiClientError(error) && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: isOperator,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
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
    prescription: query.data ?? null,
    isDemoPreview,
  };
}

export function useSavePrescriptionDraft(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const inFlightRef = React.useRef(false);

  return useMutation<PrescriptionRecord, unknown, PrescriptionPayload>({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_DRAFT_SAVE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return saveDemoPrescriptionDraft(appointmentId, payload);
        }
        return await prescriptionService.saveDraft(appointmentId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (draft) => {
      if (user?.id) {
        queryClient.setQueryData(
          OPERATOR_PRESCRIPTION_QUERY_KEYS.detail(user.id, appointmentId),
          draft
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });

      toast.success("Prescription draft saved.", {
        id: `rx-draft-saved-${appointmentId}`,
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_DRAFT_SAVE_BLOCKED"
      ) {
        return;
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to save your draft right now. Please keep this page open and try again.";
      toast.error(message, { id: `rx-draft-error-${appointmentId}` });
    },
  });
}

export function useIssuePrescription(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const inFlightRef = React.useRef(false);

  return useMutation<PrescriptionRecord, unknown, PrescriptionPayload>({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_ISSUE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return issueDemoPrescription(appointmentId, payload);
        }
        return await prescriptionService.issuePrescription(
          appointmentId,
          payload
        );
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (issued) => {
      if (user?.id) {
        queryClient.setQueryData(
          OPERATOR_PRESCRIPTION_QUERY_KEYS.detail(user.id, appointmentId),
          issued
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: PRESCRIPTION_QUERY_KEYS.prescription(
          user?.id || "anon",
          appointmentId
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: ["prescription"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["appointment-detail"],
      });

      toast.success("Prescription issued successfully.", {
        id: `rx-issued-${appointmentId}`,
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_ISSUE_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_PRESCRIPTION_QUERY_KEYS.root,
        });
      }

      const message = isApiClientError(error)
        ? error.message
        : "The prescription could not be issued. Please verify your entries and try again.";
      toast.error(message, { id: `rx-issue-error-${appointmentId}` });
    },
  });
}
