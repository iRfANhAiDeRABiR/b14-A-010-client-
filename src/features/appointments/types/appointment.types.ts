import type {
  ApiResponse,
  AppointmentStatus,
  ConsultationMode,
  ConsultationProgress,
  PaginatedResponse,
  PaymentStatus,
} from "@/types";

export type BookingStepIndex = 0 | 1 | 2 | 3;

export type AppointmentListGroup =
  | "all"
  | "upcoming"
  | "pending_payment"
  | "completed"
  | "cancelled";

export type AppointmentSortOption = "upcoming" | "recent" | "oldest";

export interface AppointmentDoctorSummary {
  id: string;
  name: string;
  departmentName?: string;
  departmentSlug?: string;
  profileImage?: string | null;
  qualifications?: string[];
  registrationNumber?: string | null;
  isVerified?: boolean;
  clinicId?: string | null;
  clinicName?: string | null;
  clinicCity?: string | null;
  clinicAddress?: string | null;
  clinicCoordinates?: {
    lat: number;
    lng: number;
  };
}

export interface AppointmentPatientSummary {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
}

export interface AppointmentReviewSummary {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  appointmentReference: string;
  slotId: string;
  doctor: AppointmentDoctorSummary;
  patient?: AppointmentPatientSummary;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  consultationProgress: ConsultationProgress;
  consultationMode: ConsultationMode;
  consultationFee: number;
  currency: string;
  startAt: string;
  endAt: string;
  clinicId?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  clinicCity?: string | null;
  clinicCoordinates?: {
    lat: number;
    lng: number;
  };
  arrivalInstructions?: string | null;
  symptoms?: string;
  medicalHistory?: string;
  reservationExpiresAt?: string | null;
  serverTime?: string | null;
  paymentId?: string | null;
  paymentReference?: string | null;
  transactionId?: string | null;
  paymentProcessing?: boolean;
  paidAt?: string | null;
  confirmedAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  prescriptionIssuedAt?: string | null;
  hasPrescription?: boolean;
  hasConsultationNotes?: boolean;
  hasReview?: boolean;
  review?: AppointmentReviewSummary | null;
  canCancel?: boolean;
  canJoin?: boolean;
  canReview?: boolean;
  createdAt?: string;
  updatedAt?: string;
  isDemoPreview?: boolean;
}

export interface PatientAppointmentFilters {
  group: AppointmentListGroup;
  search?: string;
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
  mode?: ConsultationMode;
  dateFrom?: string;
  dateTo?: string;
  sort: AppointmentSortOption;
  page: number;
  limit: number;
}

export interface AppointmentGroupCounts {
  all: number;
  upcoming: number;
  pending_payment: number;
  completed: number;
  cancelled: number;
}

export interface PatientAppointmentsResponse
  extends PaginatedResponse<AppointmentRecord> {
  counts?: AppointmentGroupCounts;
}

export interface AppointmentMeetingAccess {
  available: boolean;
  status: "upcoming" | "not_yet_available" | "available" | "in_progress" | "completed" | "unavailable";
  meetingUrl?: string | null;
  providerName?: string | null;
  availableFrom?: string | null;
  message?: string | null;
}

export type AppointmentMeetingResponse = ApiResponse<AppointmentMeetingAccess>;

/**
 * Minimal client payload for creating a reservation.
 * Patient identity, doctor identity, date/time, consultation mode, and consultation fee
 * MUST be derived authoritatively by the backend from the authenticated session and slot record.
 */
export interface CreateAppointmentPayload {
  slotId: string;
  symptoms: string;
  medicalHistory?: string;
}

export type CreateAppointmentResponse = ApiResponse<AppointmentRecord>;
export type AppointmentDetailResponse = ApiResponse<AppointmentRecord>;
export type CancelAppointmentResponse = ApiResponse<AppointmentRecord>;
export type SingleSlotResponse = ApiResponse<
  import("@/features/appointments/types/availability.types").AppointmentSlot
>;

/**
 * Prepared boundary for checkout navigation (`/checkout/[appointmentId]`).
 */
export interface PaymentPreparationContext {
  appointmentId: string;
  appointmentReference: string;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  consultationFee: number;
  currency: string;
  reservationExpiresAt: string | null;
  isExpired: boolean;
}
