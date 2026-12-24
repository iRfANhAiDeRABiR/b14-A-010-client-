import type { AnalyticsGroupBy } from "@/features/analytics/types/analytics.types";
import type { SupportTicketStatus } from "@/features/contact/types/contact.types";
import type { PaymentGatewayOutcome } from "@/features/payments/types/payment.types";
import type {
  ApiResponse,
  AppointmentStatus,
  ConsultationMode,
  ConsultationProgress,
  PaginatedResponse,
  PaymentStatus,
} from "@/types";

// ==================================================
// ADMIN ANALYTICS TYPES
// ==================================================

export type AdminAnalyticsPeriodPreset =
  | "today"
  | "last7days"
  | "last30days"
  | "last3months"
  | "last6months"
  | "last12months"
  | "thisYear"
  | "allTime"
  | "custom";

export interface AdminAnalyticsFilters {
  startDate?: string;
  endDate?: string;
  interval?: AnalyticsGroupBy;
  timezone?: string;
}

export interface AdminAnalyticsSummary {
  totalRevenue: number;
  revenueChangePercent?: number | null;
  totalUsers: number;
  userGrowthPercent?: number | null;
  activeAppointments: number;
  activeAppointmentsDefinition?: string | null;
  totalDoctors: number;
  pendingDoctorApplications: number;
  unresolvedTickets: number;
  activeDepartments?: number | null;
  suspendedUsers?: number | null;
  currency?: string;
}

export interface AdminTopSpecialty {
  departmentId?: string | null;
  slug?: string | null;
  name: string;
  appointmentCount: number;
  percentage?: number | null;
  icon?: string | null;
}

export interface AdminRevenueTrendPoint {
  period: string;
  label?: string;
  revenue: number;
  verifiedPayments: number;
}

export interface AdminAppointmentTrendPoint {
  period: string;
  label?: string;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  totalAppointments?: number;
}

export interface AdminAppointmentStatusDistributionItem {
  status: AppointmentStatus;
  count: number;
  percentage?: number | null;
}

export interface AdminUserGrowthPoint {
  period: string;
  label?: string;
  newUsers: number;
  newPatients?: number;
  newOperators?: number;
  approvedOperators?: number;
}

export interface AdminAnalyticsData {
  summary: AdminAnalyticsSummary;
  topSpecialty: AdminTopSpecialty | null;
  revenueTrend: AdminRevenueTrendPoint[];
  appointmentTrend: AdminAppointmentTrendPoint[];
  appointmentStatusDistribution: AdminAppointmentStatusDistributionItem[];
  topSpecialties: AdminTopSpecialty[];
  userGrowth?: AdminUserGrowthPoint[] | null;
  lastUpdatedAt?: string | null;
  isDemoPreview?: boolean;
}

export type AdminAnalyticsResponse = ApiResponse<AdminAnalyticsData>;

// ==================================================
// ADMIN GLOBAL APPOINTMENTS TYPES
// ==================================================

export type AdminBookingSortOption =
  | "newest"
  | "oldest"
  | "date_asc"
  | "date_desc"
  | "fee_desc"
  | "fee_asc";

export type AdminBookingDatePreset =
  | "all"
  | "today"
  | "upcoming"
  | "previous"
  | "custom";

export interface AdminAppointmentPatientSummary {
  id: string;
  name: string;
  email?: string | null;
  profileImage?: string | null;
}

export interface AdminAppointmentDoctorSummary {
  id: string;
  name: string;
  profileImage?: string | null;
  professionalTitle?: string | null;
  specialty?: string | null;
  registrationNumber?: string | null;
  clinicName?: string | null;
  isVerified?: boolean;
}

export interface AdminAppointmentDepartmentSummary {
  id: string;
  name: string;
  slug?: string | null;
}

export interface AdminAppointment {
  id: string;
  bookingReference: string;
  patient: AdminAppointmentPatientSummary;
  doctor: AdminAppointmentDoctorSummary;
  department: AdminAppointmentDepartmentSummary;
  startAt: string;
  endAt: string;
  consultationMode: ConsultationMode;
  fee: number;
  currency: string;
  paymentStatus: PaymentStatus;
  appointmentStatus: AppointmentStatus;
  transactionId?: string | null;
  createdAt: string;
  isDemoPreview?: boolean;
}

export interface AdminAppointmentTimelineEvent {
  type: string;
  label: string;
  timestamp: string;
}

/**
 * Administrative appointment details strictly omit clinical privacy fields
 * (symptoms, medicalHistory, consultationNotes, prescriptions, meeting secrets).
 */
export interface AdminAppointmentDetails extends AdminAppointment {
  consultationProgress?: ConsultationProgress | null;
  serviceFee?: number | null;
  totalPayable?: number | null;
  transactionReference?: string | null;
  paidAt?: string | null;
  timeline: AdminAppointmentTimelineEvent[];
}

export interface AdminAppointmentSummary {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

export interface AdminAppointmentFilters {
  search?: string;
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
  department?: string;
  consultationType?: ConsultationMode;
  datePreset: AdminBookingDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminBookingSortOption;
  page: number;
  limit: number;
}

export interface AdminAppointmentsResponse
  extends PaginatedResponse<AdminAppointment> {
  summary?: AdminAppointmentSummary;
}

export type AdminAppointmentDetailResponse =
  ApiResponse<AdminAppointmentDetails>;

// ==================================================
// ADMIN GLOBAL TRANSACTIONS TYPES
// ==================================================

export type AdminTransactionStatus =
  | "Successful"
  | "Pending"
  | "Failed"
  | "Cancelled"
  | "Refunded";

export type AdminTransactionSortOption =
  | "newest"
  | "oldest"
  | "amount_desc"
  | "amount_asc";

export type AdminTransactionDatePreset =
  | "all"
  | "today"
  | "last7days"
  | "last30days"
  | "thisMonth"
  | "thisYear"
  | "custom";

export interface AdminTransaction {
  id: string;
  transactionId: string;
  bookingReference: string;
  appointmentId: string;
  invoiceNumber?: string | null;
  patient: {
    id: string;
    name: string;
    email?: string | null;
  };
  doctor: {
    id: string;
    name: string;
    department?: string | null;
  };
  amount: number;
  currency: string;
  gateway: string;
  transactionStatus: AdminTransactionStatus;
  paymentStatus: PaymentStatus;
  gatewayOutcome?: PaymentGatewayOutcome;
  verificationStatus?: string | null;
  paidAt?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  receiptAvailable?: boolean;
  isDemoPreview?: boolean;
}

export interface AdminTransactionTimelineEvent {
  type: string;
  label: string;
  timestamp: string;
}

export interface AdminTransactionDetails extends AdminTransaction {
  gatewayReference?: string | null;
  consultationFee?: number | null;
  serviceFee?: number | null;
  discount?: number | null;
  paymentMethodCategory?: string | null;
  appointmentStartAt?: string | null;
  consultationMode?: ConsultationMode | null;
  appointmentStatus?: AppointmentStatus | null;
  timeline: AdminTransactionTimelineEvent[];
}

export interface AdminTransactionSummary {
  totalVerifiedRevenue: number;
  successfulCount: number;
  pendingCount: number;
  failedCount: number;
  cancelledCount: number;
  refundedCount?: number;
  currency: string;
}

export interface AdminTransactionFilters {
  search?: string;
  status?: AdminTransactionStatus;
  gateway?: string;
  minAmount?: number;
  maxAmount?: number;
  datePreset: AdminTransactionDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminTransactionSortOption;
  page: number;
  limit: number;
}

export interface AdminTransactionsResponse
  extends PaginatedResponse<AdminTransaction> {
  summary?: AdminTransactionSummary;
}

export type AdminTransactionDetailResponse =
  ApiResponse<AdminTransactionDetails>;

// ==================================================
// ADMIN SUPPORT TICKETS TYPES
// ==================================================

export type AdminTicketCanonicalStatus = "open" | "in-progress" | "resolved";

export type AdminTicketSortOption = "newest" | "oldest" | "updated_desc";

export type AdminTicketDatePreset =
  | "all"
  | "today"
  | "last7days"
  | "last30days"
  | "custom";

export interface AdminSupportTicket {
  id: string;
  ticketId: string;
  userId?: string | null;
  name: string;
  email: string;
  subject: string;
  status: SupportTicketStatus;
  createdAt: string;
  updatedAt: string;
  isDemoPreview?: boolean;
}

export interface AdminTicketActivityEvent {
  type: string;
  label: string;
  timestamp: string;
  actorName?: string | null;
}

export interface AdminSupportTicketDetails extends AdminSupportTicket {
  message: string;
  resolutionNote?: string | null;
  history: AdminTicketActivityEvent[];
}

export interface AdminSupportTicketSummary {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
}

export interface AdminSupportTicketFilters {
  search?: string;
  status?: AdminTicketCanonicalStatus;
  datePreset: AdminTicketDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminTicketSortOption;
  page: number;
  limit: number;
}

export interface UpdateTicketStatusPayload {
  status: AdminTicketCanonicalStatus;
  note?: string;
}

export interface AdminSupportTicketsResponse
  extends PaginatedResponse<AdminSupportTicket> {
  summary?: AdminSupportTicketSummary;
}

export type AdminSupportTicketDetailResponse =
  ApiResponse<AdminSupportTicketDetails>;

export type AdminSupportTicketSummaryResponse =
  ApiResponse<AdminSupportTicketSummary>;
