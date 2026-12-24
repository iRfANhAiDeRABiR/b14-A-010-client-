"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { consultationNotesService } from "@/features/consultation-notes/services/consultation-notes.service";
import type {
  ConsultationNotesTextRecord,
  SaveConsultationNotesPayload,
} from "@/features/consultation-notes/types/consultation-notes.types";
import {
  deleteDemoConsultationDocument,
  getDemoOperatorDocuments,
  saveDemoConsultationNotes,
  uploadDemoConsultationDocument,
} from "@/features/consultations/fixtures/demo-consultations";
import { OPERATOR_QUEUE_QUERY_KEYS } from "@/features/consultations/hooks/use-operator-appointments";
import type { ConsultationNoteDocument } from "@/features/prescriptions/types/prescription.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_NOTES_QUERY_KEYS = {
  root: ["operator-consultation-notes"] as const,
  documents: (userId: string, appointmentId: string) =>
    ["operator-consultation-notes", userId, appointmentId] as const,
};

export function useOperatorConsultationDocuments(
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

  const query = useQuery<ConsultationNoteDocument[], ApiClientError>({
    queryKey: OPERATOR_NOTES_QUERY_KEYS.documents(userId || "anon", cleanId),
    queryFn: async ({ signal }) => {
      if (isDemoPreview) {
        return getDemoOperatorDocuments(cleanId);
      }

      try {
        return await consultationNotesService.getDocuments(cleanId, signal);
      } catch (error) {
        if (isApiClientError(error) && error.status === 404) {
          return [];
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
    documents: query.data ?? [],
    isDemoPreview,
  };
}

export function useSaveConsultationNotes(appointmentId: string) {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  return useMutation<
    ConsultationNotesTextRecord,
    unknown,
    SaveConsultationNotesPayload
  >({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_NOTES_SAVE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return saveDemoConsultationNotes(appointmentId, payload);
        }
        return await consultationNotesService.saveNotes(appointmentId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: ["consultation-notes"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });

      toast.success(
        saved.visibility === "patient_visible"
          ? "Consultation notes saved and shared with patient."
          : "Consultation draft notes saved.",
        { id: `notes-saved-${appointmentId}` }
      );
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_NOTES_SAVE_BLOCKED"
      ) {
        return;
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to save your consultation notes. Please try again.";
      toast.error(message, { id: `notes-save-error-${appointmentId}` });
    },
  });
}

export function useUploadConsultationDocument(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [progress, setProgress] = React.useState(0);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const mutation = useMutation<
    ConsultationNoteDocument,
    unknown,
    {
      file: File;
      summary?: string;
      visibility?: "patient_visible" | "doctor_draft";
    }
  >({
    retry: false,
    mutationFn: async (params) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setProgress(10);

      if (isDevelopmentDemoModeEnabled()) {
        setProgress(100);
        return uploadDemoConsultationDocument(appointmentId, params);
      }

      return consultationNotesService.uploadAttachment(appointmentId, params, {
        signal: controller.signal,
        onUploadProgress: (pct) => setProgress(pct),
      });
    },
    onSuccess: (doc) => {
      setProgress(0);
      if (user?.id) {
        queryClient.setQueryData<ConsultationNoteDocument[]>(
          OPERATOR_NOTES_QUERY_KEYS.documents(user.id, appointmentId),
          (prev) => (prev ? [doc, ...prev] : [doc])
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_NOTES_QUERY_KEYS.root,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: ["consultation-notes"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });

      toast.success("Consultation document uploaded securely.", {
        id: `doc-upload-success-${appointmentId}`,
      });
    },
    onError: (error) => {
      setProgress(0);
      if (isApiClientError(error) && error.isCanceled) {
        toast.info("Document upload cancelled.");
        return;
      }
      const message = isApiClientError(error)
        ? error.message
        : "The attachment could not be uploaded. Please try again.";
      toast.error(message, { id: `doc-upload-error-${appointmentId}` });
    },
  });

  const cancelUpload = React.useCallback(() => {
    abortControllerRef.current?.abort();
    setProgress(0);
  }, []);

  return {
    ...mutation,
    progress,
    cancelUpload,
  };
}

export function useDeleteConsultationDocument(appointmentId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<void, unknown, { noteId: string }>({
    retry: false,
    mutationFn: async ({ noteId }) => {
      if (isDevelopmentDemoModeEnabled()) {
        deleteDemoConsultationDocument(appointmentId, noteId);
        return;
      }
      await consultationNotesService.deleteAttachment(appointmentId, noteId);
    },
    onSuccess: (_, { noteId }) => {
      if (user?.id) {
        queryClient.setQueryData<ConsultationNoteDocument[]>(
          OPERATOR_NOTES_QUERY_KEYS.documents(user.id, appointmentId),
          (prev) => (prev ? prev.filter((item) => item.id !== noteId) : [])
        );
      }
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_NOTES_QUERY_KEYS.root,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_QUEUE_QUERY_KEYS.detailRoot,
      });

      toast.success("Draft consultation document removed.", {
        id: `doc-delete-${noteId}`,
      });
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to delete this consultation document.";
      toast.error(message, { id: `doc-delete-error-${appointmentId}` });
    },
  });
}
