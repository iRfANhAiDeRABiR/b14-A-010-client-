import type { ApiResponse } from "@/types";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";

export interface PatientAnalyticsSummary {
  upcomingAppointments: number;
  completedAppointments: number;
  totalPaidAmount: number;
  savedSpecialists: number;
  pendingPayments: number;
  nextAppointment: AppointmentRecord | null;
  upcomingList?: AppointmentRecord[];
  recentAppointments: AppointmentRecord[];
}

export type PatientAnalyticsResponse = ApiResponse<PatientAnalyticsSummary>;
