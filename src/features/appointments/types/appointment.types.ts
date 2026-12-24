import type {
  ApiResponse,
  AppointmentStatus,
  ConsultationMode,
  ConsultationProgress,
  PaymentStatus,
} from "@/types";

export type BookingStepIndex = 0 | 1 | 2 | 3;

export interface AppointmentDoctorSummary {
  id: string;
  name: string;
  departmentName?: string;
  profileImage?: string | null;
  qualifications?: string[];
  isVerified?: boolean;
  clinicName?: string | null;
  clinicCity?: string | null;
  clinicAddress?: string | null;
}

export interface AppointmentPatientSummary {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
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
  clinicName?: string | null;
  clinicAddress?: string | null;
  clinicCity?: string | null;
  symptoms?: string;
  medicalHistory?: string;
  reservationExpiresAt?: string | null;
  serverTime?: string | null;
  createdAt?: string;
  updatedAt?: string;
  cancelledAt?: string | null;
  isDemoPreview?: boolean;
}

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
 * Prepared boundary for Client Step 11 (SSLCommerz payment gateway integration).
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
