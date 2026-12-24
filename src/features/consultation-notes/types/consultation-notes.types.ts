import type { ConsultationNoteDocument } from "@/features/prescriptions/types/prescription.types";
import type { ApiResponse } from "@/types";

export interface ConsultationNotesTextRecord {
  appointmentId: string;
  consultationSummary: string;
  clinicalObservations?: string;
  patientInstructions?: string;
  followUpNotes?: string;
  visibility: "patient_visible" | "doctor_draft";
  updatedAt?: string | null;
  isDemoPreview?: boolean;
}

export interface SaveConsultationNotesPayload {
  consultationSummary: string;
  clinicalObservations?: string;
  patientInstructions?: string;
  followUpNotes?: string;
  visibility: "patient_visible" | "doctor_draft";
}

export interface ConsultationNotesWorkspaceData {
  textNotes: ConsultationNotesTextRecord | null;
  documents: ConsultationNoteDocument[];
}

export type SaveConsultationNotesResponse =
  ApiResponse<ConsultationNotesTextRecord>;
export type UploadConsultationDocumentResponse =
  ApiResponse<ConsultationNoteDocument>;
