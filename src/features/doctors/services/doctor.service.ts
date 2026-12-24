import { api } from "@/lib/api";
import type {
  DoctorDetail,
  DoctorDetailResponse,
  DoctorLocationsResponse,
  DoctorReviewSortOption,
  DoctorReviewsResponse,
  DoctorSearchParams,
  DoctorSearchResponse,
  DoctorSuggestionsData,
  DoctorSuggestionsResponse,
  FeaturedDoctorsResponse,
  PublicDoctor,
  RelatedDoctorsResponse,
} from "@/features/doctors/types/doctor.types";

const DOCTOR_ENDPOINTS = {
  FEATURED: "/doctors/featured",
  LIST: "/doctors",
  DETAIL: (id: string) => `/doctors/${encodeURIComponent(id)}`,
  REVIEWS: (id: string) => `/doctors/${encodeURIComponent(id)}/reviews`,
  RELATED: (id: string) => `/doctors/${encodeURIComponent(id)}/related`,
  SUGGESTIONS: "/doctors/suggestions",
  LOCATIONS: "/doctors/locations",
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
    if (params.condition?.trim()) {
      cleanParams.condition = params.condition.trim();
    }
    if (params.department?.trim()) {
      cleanParams.department = params.department.trim();
    }
    if (params.location?.trim()) {
      cleanParams.location = params.location.trim();
    }
    if (params.clinicId?.trim()) {
      cleanParams.clinicId = params.clinicId.trim();
    }
    if (params.excludeId?.trim()) {
      cleanParams.excludeId = params.excludeId.trim();
    }
    if (
      typeof params.minFee === "number" &&
      Number.isFinite(params.minFee) &&
      params.minFee >= 0
    ) {
      cleanParams.minFee = params.minFee;
    }
    if (
      typeof params.maxFee === "number" &&
      Number.isFinite(params.maxFee) &&
      params.maxFee >= 0
    ) {
      cleanParams.maxFee = params.maxFee;
    }
    if (params.mode) {
      cleanParams.mode = params.mode;
    }
    if (
      typeof params.minRating === "number" &&
      Number.isFinite(params.minRating) &&
      params.minRating > 0
    ) {
      cleanParams.minRating = params.minRating;
    }
    if (params.sort?.trim()) {
      cleanParams.sort = params.sort.trim();
    }
    if (typeof params.page === "number" && params.page >= 1) {
      cleanParams.page = params.page;
    }
    if (typeof params.limit === "number" && params.limit >= 1) {
      cleanParams.limit = params.limit;
    }

    return api.get<DoctorSearchResponse>(DOCTOR_ENDPOINTS.LIST, {
      params: cleanParams,
      signal,
    });
  },

  async getDoctorById(
    doctorId: string,
    signal?: AbortSignal
  ): Promise<DoctorDetail> {
    const response = await api.get<DoctorDetailResponse>(
      DOCTOR_ENDPOINTS.DETAIL(doctorId),
      { signal }
    );
    return response.data;
  },

  async getDoctorReviews(
    doctorId: string,
    params: {
      page?: number;
      limit?: number;
      sort?: DoctorReviewSortOption;
    } = {},
    signal?: AbortSignal
  ): Promise<DoctorReviewsResponse> {
    const cleanParams: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 5,
    };

    if (params.sort) {
      cleanParams.sort = params.sort;
    }

    return api.get<DoctorReviewsResponse>(DOCTOR_ENDPOINTS.REVIEWS(doctorId), {
      params: cleanParams,
      signal,
    });
  },

  async getRelatedDoctors(
    doctorId: string,
    limit = 4,
    signal?: AbortSignal
  ): Promise<PublicDoctor[]> {
    const response = await api.get<RelatedDoctorsResponse>(
      DOCTOR_ENDPOINTS.RELATED(doctorId),
      {
        params: { limit },
        signal,
      }
    );

    return Array.isArray(response.data) ? response.data : [];
  },

  async getSuggestions(
    search: string,
    limit = 6,
    signal?: AbortSignal
  ): Promise<DoctorSuggestionsData> {
    const trimmed = search.trim();
    if (trimmed.length < 2) {
      return { departments: [], doctors: [], conditions: [] };
    }

    const response = await api.get<DoctorSuggestionsResponse>(
      DOCTOR_ENDPOINTS.SUGGESTIONS,
      {
        params: { search: trimmed, limit },
        signal,
      }
    );

    const payload = response.data;
    return {
      departments: Array.isArray(payload?.departments) ? payload.departments : [],
      doctors: Array.isArray(payload?.doctors) ? payload.doctors : [],
      conditions: Array.isArray(payload?.conditions) ? payload.conditions : [],
    };
  },

  async getLocations(signal?: AbortSignal): Promise<string[]> {
    const response = await api.get<DoctorLocationsResponse>(
      DOCTOR_ENDPOINTS.LOCATIONS,
      { signal }
    );

    return Array.isArray(response.data) ? response.data : [];
  },
};
