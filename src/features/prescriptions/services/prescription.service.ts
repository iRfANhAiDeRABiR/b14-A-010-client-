import { api, type DownloadPdfResult } from "@/lib/api";
import type {
  ConsultationNoteDocument,
  ConsultationNotesResponse,
  PrescriptionRecord,
  PrescriptionResponse,
} from "@/features/prescriptions/types/prescription.types";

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

/**
 * Triggers a safe browser file download from an authenticated Blob and immediately
 * schedules temporary object URL cleanup to prevent memory leaks.
 */
export function triggerAuthenticatedBlobDownload(
  blob: Blob,
  filename: string
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const safeName = filename.replace(/[/\\?%*:|"<>]/g, "-").trim() || "document.pdf";
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = safeName;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}
