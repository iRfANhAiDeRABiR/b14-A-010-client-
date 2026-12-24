import { api, type DownloadPdfResult } from "@/lib/api";
import { triggerAuthenticatedBlobDownload } from "@/lib/download.utils";
import type {
  ConsultationNoteDocument,
  ConsultationNotesResponse,
  PrescriptionRecord,
  PrescriptionResponse,
} from "@/features/prescriptions/types/prescription.types";

export { triggerAuthenticatedBlobDownload };

const PRESCRIPTION_ENDPOINTS = {
  PRESCRIPTION: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/prescription`,
  PRESCRIPTION_DOWNLOAD: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/prescription/download`,
  NOTES: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/notes`,
  NOTE_DOWNLOAD: (appointmentId: string, noteId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/notes/${encodeURIComponent(noteId)}/download`,
} as const;

export const prescriptionService = {
  async getPrescription(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<PrescriptionRecord> {
    const response = await api.get<PrescriptionResponse>(
      PRESCRIPTION_ENDPOINTS.PRESCRIPTION(appointmentId),
      { signal }
    );
    return response.data;
  },

  async downloadPrescriptionPdf(
    appointmentId: string,
    fallbackFilename = "caresync-prescription.pdf",
    signal?: AbortSignal
  ): Promise<DownloadPdfResult> {
    return api.downloadPdf(
      PRESCRIPTION_ENDPOINTS.PRESCRIPTION_DOWNLOAD(appointmentId),
      fallbackFilename,
      { signal }
    );
  },

  async getConsultationNotes(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<ConsultationNoteDocument[]> {
    const response = await api.get<ConsultationNotesResponse>(
      PRESCRIPTION_ENDPOINTS.NOTES(appointmentId),
      { signal }
    );
    return response.data ?? [];
  },

  async downloadConsultationNote(
    appointmentId: string,
    noteId: string,
    fallbackFilename = "caresync-consultation-note.pdf",
    signal?: AbortSignal
  ): Promise<DownloadPdfResult> {
    return api.downloadPdf(
      PRESCRIPTION_ENDPOINTS.NOTE_DOWNLOAD(appointmentId, noteId),
      fallbackFilename,
      { signal }
    );
  },
};
