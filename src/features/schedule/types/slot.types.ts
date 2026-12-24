import type { ApiResponse, ConsultationMode, PaginatedResponse } from "@/types";

export type SlotStatus = "available" | "held" | "booked" | "cancelled";

export type ScheduleViewMode = "month" | "week" | "day" | "list";

export type ScheduleSortOption =
  | "earliest"
  | "latest"
  | "fee_asc"
  | "fee_desc";

export type SlotConflictErrorCode =
  | "SLOT_OVERLAP"
  | "SLOT_ALREADY_EXISTS"
  | "SLOT_ALREADY_BOOKED"
  | "SLOT_ON_HOLD"
  | "SLOT_NO_LONGER_EDITABLE"
  | "SCHEDULE_CHANGED";

export interface ConsultationSlot {
  id: string;
  doctorId: string;
  doctorName: string;
  clinicId?: string | null;
  clinicName?: string | null;
  startAt: string;
  endAt: string;
  consultationFee: number;
  consultationMode: ConsultationMode;
  status: SlotStatus;
  canEdit?: boolean;
  canDelete?: boolean;
  appointmentId?: string | null;
  holdExpiresAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  isDemoPreview?: boolean;
}

/**
 * Strictly editable consultation fields submitted by the doctor/operator.
 * doctorId, doctorName, clinicId, and clinicName MUST be injected server-side
 * from the verified JWT session and operator profile.
 */
export interface CreateSlotPayload {
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  consultationMode: ConsultationMode;
}

export type UpdateSlotPayload = CreateSlotPayload;

export interface ScheduleFilters {
  view: ScheduleViewMode;
  date: string;
  dateFrom?: string;
  dateTo?: string;
  mode?: ConsultationMode;
  status?: SlotStatus;
  sort: ScheduleSortOption;
  page: number;
  limit: number;
}

export interface ScheduleSummary {
  todaySlots: number;
  availableSlots: number;
  bookedSlots: number;
  upcomingConsultations: number;
  heldSlots?: number;
  reportingPeriodLabel?: string;
}

export interface SlotConflictErrorDetails {
  code?: SlotConflictErrorCode | string;
  message: string;
  conflictingSlot?: Partial<ConsultationSlot>;
}

export type SlotListResponse = PaginatedResponse<ConsultationSlot>;
export type SlotDetailResponse = ApiResponse<ConsultationSlot>;
export type ScheduleSummaryResponse = ApiResponse<ScheduleSummary>;
export type SlotMutationResponse = ApiResponse<ConsultationSlot>;

export type OperatorScheduleEligibilityState =
  | "eligible"
  | "not_submitted"
  | "pending"
  | "rejected"
  | "suspended"
  | "restricted";

export interface OperatorScheduleEligibility {
  canManageSlots: boolean;
  state: OperatorScheduleEligibilityState;
  rejectionReason?: string | null;
}
