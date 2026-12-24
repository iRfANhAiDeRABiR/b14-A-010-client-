import { api } from "@/lib/api";
import type {
  ClinicDetailResponse,
  ClinicFilters,
  ClinicsListResponse,
  PublicClinic,
} from "@/features/clinics/types/clinic.types";

const CLINIC_ENDPOINTS = {
  LIST: "/clinics",
  DETAIL: (id: string) => `/clinics/${encodeURIComponent(id)}`,
} as const;

export const clinicService = {
  async getClinics(
    filters: Partial<ClinicFilters> = {},
    signal?: AbortSignal
  ): Promise<ClinicsListResponse> {
    const params: Record<string, string | number> = {};

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.location?.trim()) {
      params.location = filters.location.trim();
    }
    if (filters.department?.trim()) {
      params.department = filters.department.trim();
    }
    if (filters.category) {
      params.category = filters.category;
    }
    if (typeof filters.page === "number" && filters.page >= 1) {
      params.page = filters.page;
    }
    if (typeof filters.limit === "number" && filters.limit >= 1) {
      params.limit = filters.limit;
    }

    return api.get<ClinicsListResponse>(CLINIC_ENDPOINTS.LIST, {
      params,
      signal,
    });
  },

  async getClinicById(
    clinicId: string,
    signal?: AbortSignal
  ): Promise<PublicClinic> {
    const response = await api.get<ClinicDetailResponse>(
      CLINIC_ENDPOINTS.DETAIL(clinicId),
      { signal }
    );
    return response.data;
  },
};
