import { api } from "@/lib/api";
import type {
  AdminAppointmentDetailResponse,
  AdminAppointmentDetails,
  AdminAppointmentFilters,
  AdminAppointmentsResponse,
} from "@/features/admin/types/admin-operations.types";

const ADMIN_APPOINTMENT_ENDPOINTS = {
  ROOT: "/admin/appointments",
  DETAIL: (appointmentId: string) =>
    `/admin/appointments/${encodeURIComponent(appointmentId)}`,
} as const;

export const adminAppointmentsService = {
  async getAppointments(
    filters: AdminAppointmentFilters,
    signal?: AbortSignal
  ): Promise<AdminAppointmentsResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.status) {
      params.status = filters.status;
    }
    if (filters.paymentStatus) {
      params.paymentStatus = filters.paymentStatus;
    }
    if (filters.department?.trim()) {
      params.department = filters.department.trim();
    }
    if (filters.consultationType) {
      params.consultationType = filters.consultationType;
    }
    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }

    return api.get<AdminAppointmentsResponse>(
      ADMIN_APPOINTMENT_ENDPOINTS.ROOT,
      { params, signal }
    );
  },

  async getAppointmentDetails(
    appointmentId: string,
    signal?: AbortSignal
  ): Promise<AdminAppointmentDetails> {
    const response = await api.get<AdminAppointmentDetailResponse>(
      ADMIN_APPOINTMENT_ENDPOINTS.DETAIL(appointmentId),
      { signal }
    );
    return response.data;
  },
};
