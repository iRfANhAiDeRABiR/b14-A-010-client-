import type { ApiResponse, ConsultationMode } from "@/types";

export type PrescriptionStatus = "draft" | "issued";

export interface PrescriptionMedicine {
  name: string;
  strength?: string | null;
  dose?: string | null;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  route?: string | null;
  instructions?: string | null;
}

export type PrescriptionMedicationItem = PrescriptionMedicine;

export interface PrescriptionPayload {
  clinicalAssessment?: string;
  medicines: Array<{
    name: string;
    strength?: string;
    dose?: string;
    frequency?: string;
    duration?: string;
    route?: string;
    instructions?: string;
  }>;
  additionalInstructions?: string;
  followUpDate?: string;
  followUpInstructions?: string;
}

export interface PrescriptionRecord {
  id: string;
  appointmentId: string;
  appointmentReference: string;
  prescriptionReference?: string | null;
  status?: PrescriptionStatus;
  issuedAt: string;
  updatedAt?: string | null;
  consultationDate?: string | null;
  consultationMode?: ConsultationMode | null;
  doctor: {
    id: string;
    name: string;
    professionalTitle?: string | null;
    qualifications?: string[];
    registrationNumber?: string | null;
    departmentName?: string | null;
    clinicName?: string | null;
  };
  patient: {
    name: string;
    patientReference?: string | null;
  };
  diagnosisSummary?: string | null;
  clinicalAssessment?: string | null;
  medications: PrescriptionMedicationItem[];
  clinicalInstructions?: string | null;
  additionalInstructions?: string | null;
  followUpDate?: string | null;
  followUpGuidance?: string | null;
  followUpInstructions?: string | null;
  downloadAvailable?: boolean;
  isDemoPreview?: boolean;
}

export type PrescriptionResponse = ApiResponse<PrescriptionRecord>;

export type ConsultationNoteVisibility = "patient_visible" | "doctor_draft";

export interface ConsultationNoteDocument {
  id: string;
  appointmentId: string;
  displayName: string;
  issuedAt: string;
  mimeType: string;
  fileSize?: number | null;
  doctorName?: string | null;
  summary?: string | null;
  visibility?: ConsultationNoteVisibility;
  canDelete?: boolean;
  isDemoPreview?: boolean;
}

export type ConsultationNotesResponse = ApiResponse<ConsultationNoteDocument[]>;
