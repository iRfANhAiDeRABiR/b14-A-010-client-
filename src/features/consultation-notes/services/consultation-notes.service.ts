import { api } from "@/lib/api";
import type {
  ConsultationNotesTextRecord,
  SaveConsultationNotesPayload,
  SaveConsultationNotesResponse,
  UploadConsultationDocumentResponse,
} from "@/features/consultation-notes/types/consultation-notes.types";
import type {
  ConsultationNoteDocument,
  ConsultationNotesResponse,
} from "@/features/prescriptions/types/prescription.types";

const CONSULTATION_NOTES_ENDPOINTS = {
  LIST: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/notes`,
  SAVE_NOTES: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/notes`,
  UPLOAD_ATTACHMENT: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/notes/attachments`,
  DELETE_ATTACHMENT: (appointmentId: string, noteId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/notes/${encodeURIComponent(noteId)}`,
} as const;

export const consultationNotesService = {
  async getDocuments(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<ConsultationNoteDocument[]> {
    const response = await api.get<ConsultationNotesResponse>(
      CONSULTATION_NOTES_ENDPOINTS.LIST(appointmentId),
      { signal }
    );
    return response.data ?? [];
  },

  async saveNotes(
    appointmentId: string,
    payload: SaveConsultationNotesPayload,
    signal?: AbortSignal
  ): Promise<ConsultationNotesTextRecord> {
    const cleanPayload: SaveConsultationNotesPayload = {
      consultationSummary: payload.consultationSummary.trim(),
      ...(payload.clinicalObservations?.trim()
        ? { clinicalObservations: payload.clinicalObservations.trim() }
        : {}),
      ...(payload.patientInstructions?.trim()
        ? { patientInstructions: payload.patientInstructions.trim() }
        : {}),
      ...(payload.followUpNotes?.trim()
        ? { followUpNotes: payload.followUpNotes.trim() }
        : {}),
      visibility: payload.visibility,
    };

    const response = await api.post<
      SaveConsultationNotesResponse,
      SaveConsultationNotesPayload
    >(CONSULTATION_NOTES_ENDPOINTS.SAVE_NOTES(appointmentId), cleanPayload, {
      signal,
    });
    return response.data;
  },

  /**
   * Uploads private consultation files directly to protected backend storage via multipart FormData.
   * MUST NEVER route confidential patient documents through public image hosting (e.g. ImgBB).
   */
  async uploadAttachment(
    appointmentId: string,
    params: {
      file: File;
      summary?: string;
      visibility?: "patient_visible" | "doctor_draft";
    },
    options?: {
      signal?: AbortSignal;
      onUploadProgress?: (percent: number) => void;
    }
  ): Promise<ConsultationNoteDocument> {
    const formData = new FormData();
    formData.append("file", params.file);
    if (params.summary?.trim()) {
      formData.append("summary", params.summary.trim());
    }
    if (params.visibility) {
      formData.append("visibility", params.visibility);
    }

    const response = await api.postForm<UploadConsultationDocumentResponse>(
      CONSULTATION_NOTES_ENDPOINTS.UPLOAD_ATTACHMENT(appointmentId),
      formData,
      {
        signal: options?.signal,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && progressEvent.total > 0) {
            const pct = Math.min(
              100,
              Math.round((progressEvent.loaded * 100) / progressEvent.total)
            );
            options?.onUploadProgress?.(pct);
          }
        },
      }
    );

    return response.data;
  },

  async deleteAttachment(
    appointmentId: string,
    noteId: string,
    signal?: AbortSignal
  ): Promise<void> {
    await api.delete(
      CONSULTATION_NOTES_ENDPOINTS.DELETE_ATTACHMENT(appointmentId, noteId),
      { signal }
    );
  },
};
