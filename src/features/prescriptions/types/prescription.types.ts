import type { ApiResponse } from "@/types";

export interface PrescriptionMedicationItem {
  name: string;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  instructions?: string | null;
}

export interface PrescriptionRecord {
  id: string;
  appointmentId: string;
  appointmentReference: string;
  issuedAt: string;
  doctor: {
    id: string;
    name: string;
    qualifications?: string[];
    registrationNumber?: string | null;
    departmentName?: string;
    clinicName?: string | null;
  };
  patient: {
    name: string;
  };
  diagnosisSummary?: string | null;
  medications: PrescriptionMedicationItem[];
  clinicalInstructions?: string | null;
  followUpGuidance?: string | null;
  downloadAvailable?: boolean;
  isDemoPreview?: boolean;
}

export type PrescriptionResponse = ApiResponse<PrescriptionRecord>;

export interface ConsultationNoteDocument {
  id: string;
  appointmentId: string;
  displayName: string;
  issuedAt: string;
  mimeType: string;
  fileSize?: number | null;
  doctorName?: string | null;
  summary?: string | null;
  isDemoPreview?: boolean;
}

export type ConsultationNotesResponse = ApiResponse<ConsultationNoteDocument[]>;
