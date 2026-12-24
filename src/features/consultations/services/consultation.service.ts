import { api } from "@/lib/api";
import type {
  AppointmentMeetingAccess,
  AppointmentMeetingResponse,
} from "@/features/appointments/types/appointment.types";
import type {
  OperatorAppointmentsResponse,
  OperatorConsultationDetail,
  OperatorConsultationDetailResponse,
  OperatorQueueFilters,
  OperatorQueueSummary,
  OperatorQueueSummaryResponse,
  UpdateAttendancePayload,
  UpdateConsultationProgressPayload,
} from "@/features/consultations/types/consultation.types";

const OPERATOR_QUEUE_ENDPOINTS = {
  ROOT: "/operator/appointments",
  SUMMARY: "/operator/appointments/summary",
  DETAIL: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}`,
  ATTENDANCE: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/attendance`,
  PROGRESS: (appointmentId: string) =>
    `/operator/appointments/${encodeURIComponent(appointmentId)}/progress`,
  MEETING: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/meeting`,
} as const;

export const consultationService = {
  /**
   * Lists scheduled patient queue records for the authenticated operator.
   * Doctor identity is strictly resolved server-side from HttpOnly JWT cookies.
   */
  async getQueueAppointments(
    filters: OperatorQueueFilters,
    signal?: AbortSignal
  ): Promise<OperatorAppointmentsResponse> {
    const params: Record<string, string | number> = {
      date: filters.date,
      sort: "earliest",
      page: filters.page,
      limit: filters.limit,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.progress) {
      params.consultationProgress = filters.progress;
    }
    if (filters.attendance) {
      params.attendance = filters.attendance;
    }
    if (filters.mode) {
      params.mode = filters.mode;
    }
    if (filters.status) {
      params.appointmentStatus = filters.status;
    }

    return api.get<OperatorAppointmentsResponse>(
      OPERATOR_QUEUE_ENDPOINTS.ROOT,
      { params, signal }
    );
  },

  async getQueueSummary(
    date: string,
    signal?: AbortSignal
  ): Promise<OperatorQueueSummary> {
    const response = await api.get<OperatorQueueSummaryResponse>(
      OPERATOR_QUEUE_ENDPOINTS.SUMMARY,
      {
        params: { date },
        signal,
      }
    );
    return response.data;
  },

  async getConsultationDetails(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<OperatorConsultationDetail> {
    const response = await api.get<OperatorConsultationDetailResponse>(
      OPERATOR_QUEUE_ENDPOINTS.DETAIL(appointmentId),
      { signal }
    );
    return response.data;
  },

  async updateAttendance(
    appointmentId: string,
    payload: UpdateAttendancePayload,
    signal?: AbortSignal
  ): Promise<OperatorConsultationDetail> {
    const cleanPayload: UpdateAttendancePayload = {
      attendance: payload.attendance,
      ...(payload.version !== undefined ? { version: payload.version } : {}),
    };

    const response = await api.patch<
      OperatorConsultationDetailResponse,
      UpdateAttendancePayload
    >(OPERATOR_QUEUE_ENDPOINTS.ATTENDANCE(appointmentId), cleanPayload, {
      signal,
    });
    return response.data;
  },

  async updateProgress(
    appointmentId: string,
    payload: UpdateConsultationProgressPayload,
    signal?: AbortSignal
  ): Promise<OperatorConsultationDetail> {
    const cleanPayload: UpdateConsultationProgressPayload = {
      consultationProgress: payload.consultationProgress,
      ...(payload.version !== undefined ? { version: payload.version } : {}),
    };

    const response = await api.patch<
      OperatorConsultationDetailResponse,
      UpdateConsultationProgressPayload
    >(OPERATOR_QUEUE_ENDPOINTS.PROGRESS(appointmentId), cleanPayload, {
      signal,
    });
    return response.data;
  },

  async getConsultationMeeting(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<AppointmentMeetingAccess> {
    const response = await api.get<AppointmentMeetingResponse>(
      OPERATOR_QUEUE_ENDPOINTS.MEETING(appointmentId),
      { signal }
    );
    return response.data;
  },
};
