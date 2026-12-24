import type {
  ApiResponse,
  AppointmentStatus,
  ConsultationMode,
  ConsultationProgress,
  PaymentStatus,
} from "@/types";
import type { AppointmentDoctorSummary } from "@/features/appointments/types/appointment.types";

export type PaymentGatewayEnvironment = "sandbox" | "live";

export type PaymentResultRouteKind = "success" | "fail" | "cancel";

/**
 * Operational gateway outcome reported by the backend alongside
 * the authoritative assignment database PaymentStatus (`Paid` | `Unpaid`).
 */
export type PaymentGatewayOutcome =
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "REQUIRES_RECONCILIATION";

/**
 * Minimal client request payload for initiating SSLCommerz checkout.
 * Consultation fee, currency, and patient ownership MUST be resolved by the backend.
 */
export interface InitiatePaymentPayload {
  appointmentId: string;
}

export interface InitiatePaymentResult {
  paymentId: string;
  paymentReference: string;
  gatewayUrl: string;
  expiresAt?: string | null;
}

export type InitiatePaymentResponse = ApiResponse<InitiatePaymentResult>;

export interface PaymentStatusRecord {
  paymentId: string;
  paymentReference?: string;
  transactionId: string;
  appointmentId: string;
  appointmentReference: string;
  paymentStatus: PaymentStatus;
  gatewayStatus: PaymentGatewayOutcome;
  appointmentStatus: AppointmentStatus;
  consultationProgress?: ConsultationProgress;
  amount: number;
  currency: string;
  paidAt?: string | null;
  canRetry: boolean;
  failureMessage?: string | null;
  doctor?: AppointmentDoctorSummary;
  consultationMode?: ConsultationMode;
  startAt?: string;
  endAt?: string;
  clinicName?: string | null;
  clinicAddress?: string | null;
  reservationExpiresAt?: string | null;
  serverTime?: string | null;
  isDemoPreview?: boolean;
}

export type PaymentStatusResponse = ApiResponse<PaymentStatusRecord>;

export type CheckoutEligibilityStatus =
  | "valid"
  | "already_paid"
  | "expired"
  | "cancelled"
  | "payment_processing"
  | "ineligible";

export interface CheckoutEligibilityResult {
  status: CheckoutEligibilityStatus;
  canPay: boolean;
  reason?: string;
}

export type ResolvedPaymentResultView =
  | "verified_paid_confirmed"
  | "paid_requires_reconciliation"
  | "verifying"
  | "failed"
  | "cancelled"
  | "expired";
