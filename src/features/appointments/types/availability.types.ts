import type { ApiResponse, ConsultationMode } from "@/types";

export type AppointmentSlotStatus =
  | "available"
  | "booked"
  | "expired"
  | "unavailable";

export interface AppointmentSlot {
  id: string;
  doctorId: string;
  clinicId?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  startAt: string;
  endAt: string;
  consultationMode: ConsultationMode;
  consultationFee: number;
  status: AppointmentSlotStatus;
}

export interface DoctorAvailabilityMeta {
  date: string;
  timezone?: string;
  nextAvailableDate?: string | null;
}

export interface DoctorAvailabilityResponse {
  success: boolean;
  message?: string;
  data: AppointmentSlot[];
  meta?: DoctorAvailabilityMeta;
}

export interface DoctorMonthlyAvailabilitySummary {
  month: string;
  availableDates: string[];
  unavailableDates?: string[];
}

export type DoctorMonthlyAvailabilityResponse =
  ApiResponse<DoctorMonthlyAvailabilitySummary>;
