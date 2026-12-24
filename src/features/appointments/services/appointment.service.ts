import { api } from "@/lib/api";
import type {
  AppointmentDetailResponse,
  AppointmentMeetingAccess,
  AppointmentMeetingResponse,
  AppointmentRecord,
  CancelAppointmentResponse,
  CreateAppointmentPayload,
  CreateAppointmentResponse,
  PatientAppointmentFilters,
  PatientAppointmentsResponse,
} from "@/features/appointments/types/appointment.types";

const APPOINTMENT_ENDPOINTS = {
  ROOT: "/appointments",
  DETAIL: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}`,
  CANCEL: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
  MEETING: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/meeting`,
} as const;

export const appointmentService = {
  async getPatientAppointments(
    filters: PatientAppointmentFilters,
    signal?: AbortSignal
  ): Promise<PatientAppointmentsResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.group && filters.group !== "all") {
      params.group = filters.group;
    }
    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.status) {
      params.status = filters.status;
    }
    if (filters.paymentStatus) {
      params.paymentStatus = filters.paymentStatus;
    }
    if (filters.mode) {
      params.mode = filters.mode;
    }
    if (filters.dateFrom) {
      params.dateFrom = filters.dateFrom;
    }
    if (filters.dateTo) {
      params.dateTo = filters.dateTo;
    }

    return api.get<PatientAppointmentsResponse>(APPOINTMENT_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async createAppointment(
    payload: CreateAppointmentPayload,
    options: {
      idempotencyKey: string;
      signal?: AbortSignal;
    }
  ): Promise<AppointmentRecord> {
    const cleanBody: CreateAppointmentPayload = {
      slotId: payload.slotId,
      symptoms: payload.symptoms.trim(),
      ...(payload.medicalHistory?.trim()
        ? { medicalHistory: payload.medicalHistory.trim() }
        : {}),
    };

    const response = await api.post<
      CreateAppointmentResponse,
      CreateAppointmentPayload
    >(APPOINTMENT_ENDPOINTS.ROOT, cleanBody, {
      signal: options.signal,
      headers: {
        "Idempotency-Key": options.idempotencyKey,
      },
    });

    return response.data;
  },

  async getAppointmentById(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<AppointmentRecord> {
    const response = await api.get<AppointmentDetailResponse>(
      APPOINTMENT_ENDPOINTS.DETAIL(appointmentId),
      { signal }
    );

    return response.data;
  },

  async cancelAppointment(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<AppointmentRecord> {
    const response = await api.patch<CancelAppointmentResponse>(
      APPOINTMENT_ENDPOINTS.CANCEL(appointmentId),
      undefined,
      { signal }
    );

    return response.data;
  },

  async getAppointmentMeeting(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<AppointmentMeetingAccess> {
    const response = await api.get<AppointmentMeetingResponse>(
      APPOINTMENT_ENDPOINTS.MEETING(appointmentId),
      { signal }
    );

    return response.data;
  },
};
