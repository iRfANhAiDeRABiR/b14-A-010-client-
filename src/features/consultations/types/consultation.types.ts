import type {
  ApiResponse,
  AppointmentStatus,
  AttendanceStatus,
  ConsultationMode,
  ConsultationProgress,
  PaginatedResponse,
  PaymentStatus,
} from "@/types";

export interface QueuePatientListProfile {
  id: string;
  name: string;
  profileImage?: string | null;
}

/**
 * Queue list record returned by GET /api/operator/appointments.
 * Intentionally excludes full clinical symptoms, medical histories, and prescriptions
 * to keep general queue responses privacy-minimized.
 */
export interface OperatorAppointmentQueueItem {
  id: string;
  appointmentReference: string;
  slotId?: string | null;
  patient: QueuePatientListProfile;
  consultationMode: ConsultationMode;
  startAt: string;
  endAt: string;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  consultationProgress: ConsultationProgress;
  attendance: AttendanceStatus;
  queuePosition?: number | null;
  clinicName?: string | null;
  canMarkAttendance?: boolean;
  canStartConsultation?: boolean;
  hasPrescription?: boolean;
  hasConsultationNotes?: boolean;
  updatedAt?: string;
  isDemoPreview?: boolean;
}

export interface OperatorQueueSummary {
  date: string;
  scheduledCount: number;
  presentCount: number;
  inProgressCount: number;
  completedCount: number;
  absentCount?: number;
  waitingCount?: number;
  remainingCount?: number;
}

export interface OperatorQueueFilters {
  date: string;
  search?: string;
  progress?: ConsultationProgress;
  attendance?: AttendanceStatus;
  mode?: ConsultationMode;
  status?: Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled">;
  page: number;
  limit: number;
}

export interface OperatorConsultationPatientInfo {
  id: string;
  name: string;
  profileImage?: string | null;
  patientReference?: string | null;
  phone?: string | null;
  ageLabel?: string | null;
}

export interface OperatorConsultationDoctorInfo {
  id: string;
  name: string;
  professionalTitle?: string | null;
  qualifications?: string[];
  registrationNumber?: string | null;
  departmentName?: string | null;
  clinicId?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  clinicCity?: string | null;
}

export interface OperatorPreviousVisitSummary {
  id: string;
  appointmentReference?: string | null;
  visitedAt: string;
  consultationMode: ConsultationMode;
  summary: string;
  doctorName?: string | null;
  sourceLabel?: string | null;
}

export interface OperatorConsultationPermissions {
  canMarkAttendance?: boolean;
  canCorrectAttendance?: boolean;
  canStartConsultation?: boolean;
  canCompleteConsultation?: boolean;
  canAccessMeeting?: boolean;
  canWritePrescription?: boolean;
  canIssuePrescription?: boolean;
  canEditNotes?: boolean;
  canUploadDocuments?: boolean;
  requireAttendancePresent?: boolean;
}

export interface OperatorConsultationDetail {
  id: string;
  appointmentReference: string;
  slotId?: string | null;
  version?: string | number | null;
  doctor: OperatorConsultationDoctorInfo;
  patient: OperatorConsultationPatientInfo;
  consultationMode: ConsultationMode;
  consultationFee: number;
  currency: string;
  startAt: string;
  endAt: string;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  consultationProgress: ConsultationProgress;
  attendance: AttendanceStatus;
  symptoms?: string | null;
  symptomsSubmittedAt?: string | null;
  medicalHistory?: string | null;
  previousVisits?: OperatorPreviousVisitSummary[];
  hasPrescription?: boolean;
  prescriptionStatus?: "draft" | "issued" | null;
  prescriptionIssuedAt?: string | null;
  hasConsultationNotes?: boolean;
  clinicalNotes?: import("@/features/consultation-notes/types/consultation-notes.types").ConsultationNotesTextRecord | null;
  createdAt?: string | null;
  paidAt?: string | null;
  confirmedAt?: string | null;
  attendanceMarkedAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  updatedAt?: string | null;
  permissions?: OperatorConsultationPermissions;
  isDemoPreview?: boolean;
}

export interface UpdateAttendancePayload {
  attendance: Exclude<AttendanceStatus, "Not Marked">;
  version?: string | number;
}

export interface UpdateConsultationProgressPayload {
  consultationProgress: Exclude<ConsultationProgress, "Pending">;
  version?: string | number;
}

export interface OperatorAppointmentsResponse
  extends PaginatedResponse<OperatorAppointmentQueueItem> {
  summary?: OperatorQueueSummary;
}

export type OperatorQueueSummaryResponse = ApiResponse<OperatorQueueSummary>;
export type OperatorConsultationDetailResponse =
  ApiResponse<OperatorConsultationDetail>;
