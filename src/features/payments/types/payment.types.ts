import type {
  ApiResponse,
  AppointmentStatus,
  ConsultationMode,
  ConsultationProgress,
  PaginatedResponse,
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

export type PaymentSortOption =
  | "newest"
  | "oldest"
  | "amount_desc"
  | "amount_asc";

export type PaymentDatePreset =
  | "all"
  | "today"
  | "last_7_days"
  | "last_30_days"
  | "this_month"
  | "previous_month"
  | "custom";

export interface PatientPaymentFilters {
  search?: string;
  paymentStatus?: PaymentStatus;
  gatewayStatus?: PaymentGatewayOutcome;
  dateFrom?: string;
  dateTo?: string;
  datePreset?: PaymentDatePreset;
  sort: PaymentSortOption;
  page: number;
  limit: number;
}

export interface PatientPaymentSummary {
  totalPaidAmount: number;
  paidTransactionCount: number;
  pendingPaymentCount: number;
  currentMonthPaidAmount: number;
  currency: string;
}

export type PatientPaymentSummaryResponse = ApiResponse<PatientPaymentSummary>;

export interface PaymentHistoryDoctorSummary {
  id: string;
  name: string;
  department: string;
  profileImage?: string | null;
  registrationNumber?: string | null;
  clinicName?: string | null;
}

export interface InvoiceCharge {
  label: string;
  description?: string;
  quantity?: number;
  amount: number;
}

export interface PaymentListItem {
  id: string;
  paymentReference?: string;
  transactionId: string;
  appointmentId: string;
  appointmentReference: string;
  doctor: PaymentHistoryDoctorSummary;
  consultationMode?: ConsultationMode;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  gatewayStatus: PaymentGatewayOutcome;
  amount: number;
  currency: string;
  paymentMethod?: string | null;
  invoiceNumber?: string | null;
  paidAt?: string | null;
  createdAt: string;
  startAt?: string;
  endAt?: string;
  reservationExpiresAt?: string | null;
  serverTime?: string | null;
  receiptAvailable: boolean;
  canRetry: boolean;
  latestAppointmentPaid?: boolean;
  failureMessage?: string | null;
  isDemoPreview?: boolean;
}

export type PaymentHistoryResponse = PaginatedResponse<PaymentListItem>;

export interface PaymentDetailsRecord extends PaymentListItem {
  patientName?: string;
  clinicName?: string | null;
  clinicAddress?: string | null;
  issuedAt?: string | null;
  invoiceAvailable?: boolean;
  consultationFee?: number;
  additionalCharges?: InvoiceCharge[];
  totalPaid?: number;
  isSandbox?: boolean;
}

export type PaymentDetailResponse = ApiResponse<PaymentDetailsRecord>;

export interface ConsultationInvoice {
  invoiceNumber: string;
  paymentId: string;
  transactionId: string;
  appointmentId: string;
  appointmentReference: string;
  issuedAt: string;
  paidAt: string;
  currency: string;
  patientName: string;
  doctorName: string;
  doctorRegistrationNumber: string;
  department: string;
  clinicName?: string | null;
  clinicAddress?: string | null;
  consultationMode: ConsultationMode;
  appointmentStartAt: string;
  appointmentEndAt: string;
  durationMinutes?: number;
  consultationFee: number;
  additionalCharges?: InvoiceCharge[];
  totalPaid: number;
  paymentStatus: "Paid";
  paymentMethod?: string | null;
  isSandbox: boolean;
  isDemoPreview?: boolean;
}

export type ConsultationInvoiceResponse = ApiResponse<ConsultationInvoice>;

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
  invoiceNumber?: string | null;
  receiptAvailable?: boolean;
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
