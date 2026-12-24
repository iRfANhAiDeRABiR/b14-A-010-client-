"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createSyntheticPreviewDocumentBlob,
  getDemoConsultationNotes,
  getDemoPrescription,
} from "@/features/appointments/fixtures/demo-bookings";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import {
  prescriptionService,
  triggerAuthenticatedBlobDownload,
} from "@/features/prescriptions/services/prescription.service";
import type {
  ConsultationNoteDocument,
  PrescriptionRecord,
} from "@/features/prescriptions/types/prescription.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const PRESCRIPTION_QUERY_KEYS = {
  prescription: (userId: string, appointmentId: string) =>
    ["prescription", userId, appointmentId] as const,
  notes: (userId: string, appointmentId: string) =>
    ["consultation-notes", userId, appointmentId] as const,
};

export function usePrescription(
  appointmentId: string | undefined,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = appointmentId?.trim() ?? "";
  const isEligible =
    enabled && isAuthenticated && role === "patient" && Boolean(userId) && Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PrescriptionRecord | null, ApiClientError>({
    queryKey: PRESCRIPTION_QUERY_KEYS.prescription(userId || "anon", cleanId),
    queryFn: async ({ signal }) => {
      if (isDemoPreview) {
        return getDemoPrescription(cleanId);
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
    enabled: isEligible,
    staleTime: 60 * 1000,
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
  };
}

export function useDownloadPrescription() {
  return useMutation<
    void,
    unknown,
    { appointmentId: string; appointmentReference?: string }
  >({
    retry: false,
    mutationFn: async ({ appointmentId, appointmentReference }) => {
      const fallbackName = appointmentReference
        ? `CareSync-Prescription-${appointmentReference}.pdf`
        : "CareSync-Prescription.pdf";

      if (isDevelopmentDemoModeEnabled()) {
        const blob = createSyntheticPreviewDocumentBlob(fallbackName);
        triggerAuthenticatedBlobDownload(blob, fallbackName);
        return;
      }

      const result = await prescriptionService.downloadPrescriptionPdf(
        appointmentId,
        fallbackName
      );
      triggerAuthenticatedBlobDownload(result.blob, result.filename);
    },
    onSuccess: () => {
      toast.success("Prescription download started.", {
        id: "prescription-download-success",
      });
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to download the prescription document right now.";
      toast.error(message, { id: "prescription-download-error" });
    },
  });
}

export function useConsultationNotes(
  appointmentId: string | undefined,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = appointmentId?.trim() ?? "";
  const isEligible =
    enabled && isAuthenticated && role === "patient" && Boolean(userId) && Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<ConsultationNoteDocument[], ApiClientError>({
    queryKey: PRESCRIPTION_QUERY_KEYS.notes(userId || "anon", cleanId),
    queryFn: async ({ signal }) => {
      if (isDemoPreview) {
        return getDemoConsultationNotes(cleanId);
      }

      try {
        return await prescriptionService.getConsultationNotes(cleanId, signal);
      } catch (error) {
        if (isApiClientError(error) && error.status === 404) {
          return [];
        }
        throw error;
      }
    },
    enabled: isEligible,
    staleTime: 60 * 1000,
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
    notes: query.data ?? [],
  };
}

export function useDownloadConsultationNote() {
  return useMutation<
    void,
    unknown,
    { appointmentId: string; noteId: string; displayName: string }
  >({
    retry: false,
    mutationFn: async ({ appointmentId, noteId, displayName }) => {
      if (isDevelopmentDemoModeEnabled()) {
        const blob = createSyntheticPreviewDocumentBlob(displayName);
        triggerAuthenticatedBlobDownload(blob, displayName);
        return;
      }

      const result = await prescriptionService.downloadConsultationNote(
        appointmentId,
        noteId,
        displayName
      );
      triggerAuthenticatedBlobDownload(result.blob, result.filename);
    },
    onSuccess: () => {
      toast.success("Consultation note download started.", {
        id: "note-download-success",
      });
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to download this consultation note right now.";
      toast.error(message, { id: "note-download-error" });
    },
  });
}
