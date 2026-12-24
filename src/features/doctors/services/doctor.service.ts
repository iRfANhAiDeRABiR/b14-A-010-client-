import { api } from "@/lib/api";
import type {
  DoctorSearchParams,
  DoctorSearchResponse,
  FeaturedDoctorsResponse,
  PublicDoctor,
} from "@/features/doctors/types/doctor.types";

const DOCTOR_ENDPOINTS = {
  FEATURED: "/doctors/featured",
  LIST: "/doctors",
} as const;

export const doctorService = {
  async getFeaturedDoctors(
    limit = 4,
    signal?: AbortSignal
  ): Promise<PublicDoctor[]> {
    const response = await api.get<FeaturedDoctorsResponse>(
      DOCTOR_ENDPOINTS.FEATURED,
      {
        params: { limit },
        signal,
      }
    );

    return Array.isArray(response.data) ? response.data : [];
  },

  async searchDoctors(
    params: DoctorSearchParams,
    signal?: AbortSignal
  ): Promise<DoctorSearchResponse> {
    const cleanParams: Record<string, string | number> = {};

    if (params.search?.trim()) {
      cleanParams.search = params.search.trim();
    }
    if (params.department?.trim()) {
      cleanParams.department = params.department.trim();
    }
    if (params.location?.trim()) {
      cleanParams.location = params.location.trim();
    }
    if (typeof params.minFee === "number") {
      cleanParams.minFee = params.minFee;
    }
    if (typeof params.maxFee === "number") {
      cleanParams.maxFee = params.maxFee;
    }
    if (params.sort?.trim()) {
      cleanParams.sort = params.sort.trim();
    }
    if (typeof params.page === "number") {
      cleanParams.page = params.page;
    }
    if (typeof params.limit === "number") {
      cleanParams.limit = params.limit;
    }

    return api.get<DoctorSearchResponse>(DOCTOR_ENDPOINTS.LIST, {
      params: cleanParams,
      signal,
    });
  },
};
