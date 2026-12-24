import { api } from "@/lib/api";
import type {
  AppointmentDetailResponse,
  AppointmentRecord,
  CancelAppointmentResponse,
  CreateAppointmentPayload,
  CreateAppointmentResponse,
} from "@/features/appointments/types/appointment.types";

const APPOINTMENT_ENDPOINTS = {
  CREATE: "/appointments",
  DETAIL: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}`,
  CANCEL: (appointmentId: string) =>
    `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
} as const;

export const appointmentService = {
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
    >(APPOINTMENT_ENDPOINTS.CREATE, cleanBody, {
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
};
