import { api } from "@/lib/api";
import type { ConsultationMode } from "@/types";
import type { SingleSlotResponse } from "@/features/appointments/types/appointment.types";
import type {
  AppointmentSlot,
  DoctorAvailabilityResponse,
  DoctorMonthlyAvailabilityResponse,
  DoctorMonthlyAvailabilitySummary,
} from "@/features/appointments/types/availability.types";

const AVAILABILITY_ENDPOINTS = {
  SLOTS: (doctorId: string) =>
    `/doctors/${encodeURIComponent(doctorId)}/availability`,
  SINGLE_SLOT: (doctorId: string, slotId: string) =>
    `/doctors/${encodeURIComponent(doctorId)}/availability/${encodeURIComponent(slotId)}`,
  MONTHLY_SUMMARY: (doctorId: string) =>
    `/doctors/${encodeURIComponent(doctorId)}/availability-summary`,
} as const;

export const availabilityService = {
  async getDoctorAvailability(
    params: {
      doctorId: string;
      date: string;
      mode?: ConsultationMode;
    },
    signal?: AbortSignal
  ): Promise<DoctorAvailabilityResponse> {
    const queryParams: Record<string, string> = {
      date: params.date,
    };

    if (params.mode) {
      queryParams.mode = params.mode;
    }

    return api.get<DoctorAvailabilityResponse>(
      AVAILABILITY_ENDPOINTS.SLOTS(params.doctorId),
      {
        params: queryParams,
        signal,
      }
    );
  },

  async getDoctorSlotById(
    params: {
      doctorId: string;
      slotId: string;
    },
    signal?: AbortSignal
  ): Promise<AppointmentSlot> {
    const response = await api.get<SingleSlotResponse>(
      AVAILABILITY_ENDPOINTS.SINGLE_SLOT(params.doctorId, params.slotId),
      { signal }
    );

    return response.data;
  },

  async getMonthlyAvailabilitySummary(
    params: {
      doctorId: string;
      month: string;
      mode?: ConsultationMode;
    },
    signal?: AbortSignal
  ): Promise<DoctorMonthlyAvailabilitySummary> {
    const queryParams: Record<string, string> = {
      month: params.month,
    };

    if (params.mode) {
      queryParams.mode = params.mode;
    }

    const response = await api.get<DoctorMonthlyAvailabilityResponse>(
      AVAILABILITY_ENDPOINTS.MONTHLY_SUMMARY(params.doctorId),
      {
        params: queryParams,
        signal,
      }
    );

    return response.data;
  },
};
