import type { ApiResponse, ConsultationMode } from "@/types";
import type { OperatorVerificationDisplayStatus } from "@/types/dashboard";

export type OperatorApplicationStatus =
  | "not_submitted"
  | "pending"
  | "approved"
  | "rejected";

export type VerificationDocumentCategory =
  | "medical_license"
  | "professional_certificate"
  | "degree_certificate"
  | "other_credential";

export interface OperatorQualificationEntry {
  degree: string;
  specialization?: string;
  institution: string;
  year: number;
}

export interface UploadedVerificationDocument {
  id: string;
  category: VerificationDocumentCategory;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt?: string;
}

export interface OperatorProfileRecord {
  id?: string;
  applicationStatus: OperatorApplicationStatus;
  isVerified: boolean;
  canManageSlots?: boolean;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  professionalTitle: string;
  departmentId: string;
  departmentName?: string;
  specialization: string;
  experience: number;
  registrationNumber: string;
  biography: string;
  medicalConditions: string[];
  qualifications: OperatorQualificationEntry[];
  clinicId?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  city: string;
  consultationFee: number;
  consultationModes: ConsultationMode[];
  documents: UploadedVerificationDocument[];
}

export interface SubmitOperatorApplicationPayload {
  professionalTitle: string;
  departmentId: string;
  specialization: string;
  qualifications: OperatorQualificationEntry[];
  experience: number;
  registrationNumber: string;
  clinicId?: string | null;
  clinicRequestName?: string;
  clinicAddress?: string;
  city: string;
  consultationFee: number;
  consultationModes: ConsultationMode[];
  medicalConditions: string[];
  biography: string;
  documentIds: string[];
}

export type OperatorProfileResponse = ApiResponse<OperatorProfileRecord>;
export type UploadVerificationDocumentResponse =
  ApiResponse<UploadedVerificationDocument>;

export function resolveOperatorDisplayStatus(params: {
  accountStatus?: string;
  applicationStatus?: OperatorApplicationStatus;
  isVerified?: boolean;
}): OperatorVerificationDisplayStatus {
  if (params.accountStatus === "suspended") {
    return "Suspended";
  }

  if (params.isVerified) {
    return "Verified";
  }

  switch (params.applicationStatus) {
    case "approved":
      return "Approved";
    case "pending":
      return "Pending";
    case "rejected":
      return "Rejected";
    default:
      return "Not Submitted";
  }
}
