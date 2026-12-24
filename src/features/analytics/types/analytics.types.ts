import type { ApiResponse, AppointmentStatus, ConsultationMode } from "@/types";

export type AnalyticsPeriodPreset =
  | "today"
  | "last7days"
  | "last30days"
  | "thisMonth"
  | "previousMonth"
  | "last6months"
  | "thisYear"
  | "allTime"
  | "custom";

export type AnalyticsGroupBy = "day" | "week" | "month";

export interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  groupBy?: AnalyticsGroupBy;
}

export interface OperatorAnalyticsSummary {
  totalRevenue: number;
  totalAppointments: number;
  completedAppointments: number;
  confirmedAppointments: number;
  pendingAppointments: number;
  cancelledAppointments: number;
  upcomingAppointments: number;
  averageRating: number | null;
  totalReviews: number;
  paidTransactions: number;
  currency: string;
}

export interface MonthlyRevenuePoint {
  year: number;
  month: number;
  day?: number;
  label?: string;
  revenue: number;
  paidTransactions: number;
}

export interface MonthlyAppointmentVolumePoint {
  year: number;
  month: number;
  day?: number;
  label?: string;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface AppointmentStatusDistributionItem {
  status: AppointmentStatus;
  count: number;
}

export interface ConsultationModeDistributionItem {
  mode: ConsultationMode;
  count: number;
  includedStatusesLabel?: string;
}

export interface RatingDistributionItem {
  rating: 1 | 2 | 3 | 4 | 5;
  count: number;
}

/**
 * Privacy-minimized patient feedback record authorized for the operator analytics view.
 * Must NEVER expose private patient email, phone, symptoms, medical history, or prescriptions.
 */
export interface OperatorFeedbackItem {
  id: string;
  patientName: string;
  patientImage?: string | null;
  rating: number;
  comment?: string | null;
  reviewedAt: string;
  consultationMode?: ConsultationMode;
}

export interface MonthlyEarningsBreakdownRow {
  year: number;
  month: number;
  label?: string;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  paidTransactions: number;
  revenue: number;
  averageRating: number | null;
  reviewCount?: number;
}

export interface PeriodNumericComparison {
  current: number;
  previous: number | null;
}

export interface PeriodRatingComparison {
  current: number | null;
  previous: number | null;
}

export interface AnalyticsPeriodComparison {
  previousLabel?: string | null;
  isPartialComparison?: boolean;
  revenue?: PeriodNumericComparison;
  appointments?: PeriodNumericComparison;
  completed?: PeriodNumericComparison;
  averageRating?: PeriodRatingComparison;
}

export interface AnalyticsPeriodMetadata {
  dateFrom?: string | null;
  dateTo?: string | null;
  groupBy?: AnalyticsGroupBy;
  timezone?: string;
  isCompleteRange?: boolean;
}

export interface OperatorAnalyticsData {
  summary: OperatorAnalyticsSummary;
  monthlyRevenue: MonthlyRevenuePoint[];
  monthlyAppointments: MonthlyAppointmentVolumePoint[];
  appointmentStatusDistribution?: AppointmentStatusDistributionItem[];
  consultationModeDistribution?: ConsultationModeDistributionItem[];
  ratingDistribution?: RatingDistributionItem[];
  recentFeedback?: OperatorFeedbackItem[];
  monthlyBreakdown?: MonthlyEarningsBreakdownRow[];
  comparison?: AnalyticsPeriodComparison | null;
  period?: AnalyticsPeriodMetadata;
  isDemoPreview?: boolean;
}

export type OperatorAnalyticsResponse = ApiResponse<OperatorAnalyticsData>;
