import { api, type DownloadPdfResult } from "@/lib/api";
import { triggerAuthenticatedBlobDownload } from "@/lib/download.utils";
import type {
  ConsultationNoteDocument,
  ConsultationNotesResponse,
  PrescriptionPayload,
  PrescriptionRecord,
  PrescriptionResponse,
} from "@/features/prescriptions/types/prescription.types";

export { triggerAuthenticatedBlobDownload };

const PRESCRIPTION_ENDPOINTS = {
  PRESCRIPTION: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/prescription`,
  PRESCRIPTION_DOWNLOAD: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/prescription/download`,
  OPERATOR_DRAFT: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/prescription/draft`,
  OPERATOR_ISSUE: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/prescription`,
  NOTES: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/notes`,
  NOTE_DOWNLOAD: (appointmentId: string, noteId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/notes/${encodeURIComponent(noteId)}/download`,
} as const;

function sanitizePrescriptionPayload(
  payload: PrescriptionPayload
): PrescriptionPayload {
  return {
    ...(payload.clinicalAssessment?.trim()
      ? { clinicalAssessment: payload.clinicalAssessment.trim() }
      : {}),
    medicines: payload.medicines
      .map((med) => ({
        name: med.name.trim(),
        ...(med.strength?.trim() ? { strength: med.strength.trim() } : {}),
        ...(med.dose?.trim() ? { dose: med.dose.trim() } : {}),
        ...(med.frequency?.trim() ? { frequency: med.frequency.trim() } : {}),
        ...(med.duration?.trim() ? { duration: med.duration.trim() } : {}),
        ...(med.route?.trim() ? { route: med.route.trim() } : {}),
        ...(med.instructions?.trim()
          ? { instructions: med.instructions.trim() }
          : {}),
      }))
      .filter((med) => med.name.length > 0),
    ...(payload.additionalInstructions?.trim()
      ? { additionalInstructions: payload.additionalInstructions.trim() }
      : {}),
    ...(payload.followUpDate?.trim()
      ? { followUpDate: payload.followUpDate.trim() }
      : {}),
    ...(payload.followUpInstructions?.trim()
      ? { followUpInstructions: payload.followUpInstructions.trim() }
      : {}),
  };
}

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

  /**
   * Saves a protected draft digital prescription. Doctor identity, registration number,
   * and patient ownership are resolved authoritatively on the server.
   */
  async saveDraft(
    appointmentId: string,
    payload: PrescriptionPayload,
    signal?: AbortSignal
  ): Promise<PrescriptionRecord> {
    const cleanBody = sanitizePrescriptionPayload(payload);
    const response = await api.put<PrescriptionResponse, PrescriptionPayload>(
      PRESCRIPTION_ENDPOINTS.OPERATOR_DRAFT(appointmentId),
      cleanBody,
      { signal }
    );
    return response.data;
  },

  /**
   * Explicitly issues the finalized digital prescription and makes it accessible to the patient.
   */
  async issuePrescription(
    appointmentId: string,
    payload: PrescriptionPayload,
    signal?: AbortSignal
  ): Promise<PrescriptionRecord> {
    const cleanBody = sanitizePrescriptionPayload(payload);
    const response = await api.post<PrescriptionResponse, PrescriptionPayload>(
      PRESCRIPTION_ENDPOINTS.OPERATOR_ISSUE(appointmentId),
      cleanBody,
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
