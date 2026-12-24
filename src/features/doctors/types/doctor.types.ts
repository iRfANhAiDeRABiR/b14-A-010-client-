import type {
  ApiResponse,
  ConsultationMode,
  PaginatedResponse,
} from "@/types";

export type DoctorSortOption =
  | "rating"
  | "fee_asc"
  | "fee_desc"
  | "experience_desc"
  | "reviews_desc";

export type DoctorViewMode = "grid" | "list";

export interface DoctorDepartmentSummary {
  id: string;
  name: string;
  slug: string;
}

export interface DoctorClinicSummary {
  id: string;
  name: string;
  city: string;
  address?: string;
}

export interface PublicDoctor {
  id: string;
  fullName: string;
  professionalTitle?: string;
  profileImage: string | null;
  department: DoctorDepartmentSummary;
  qualifications: string[];
  experience: number;
  clinic: DoctorClinicSummary;
  consultationFee: number | null;
  feeVariesBySlot?: boolean;
  consultationModes: ConsultationMode[];
  averageRating: number | null;
  totalReviews: number;
  isVerified: boolean;
  conditions?: string[];
  nextAvailableSlot?: string | null;
  availableSlotCount?: number;
  hasAvailableSlots?: boolean;
}

export interface DoctorSearchParams {
  search?: string;
  condition?: string;
  department?: string;
  location?: string;
  minFee?: number;
  maxFee?: number;
  mode?: ConsultationMode;
  minRating?: number;
  sort?: DoctorSortOption;
  page?: number;
  limit?: number;
}

export interface DoctorFilters {
  search?: string;
  condition?: string;
  department?: string;
  location?: string;
  minFee?: number;
  maxFee?: number;
  mode?: ConsultationMode;
  minRating?: number;
  sort: DoctorSortOption;
  page: number;
  limit: number;
}

export interface DoctorSuggestionDoctorItem {
  id: string;
  fullName: string;
  departmentName: string;
  city: string;
}

export interface DoctorSuggestionDepartmentItem {
  name: string;
  slug: string;
}

export interface DoctorSuggestionConditionItem {
  label: string;
  department?: string;
}

export interface DoctorSuggestionsData {
  departments: DoctorSuggestionDepartmentItem[];
  doctors: DoctorSuggestionDoctorItem[];
  conditions: DoctorSuggestionConditionItem[];
}

export type FeaturedDoctorsResponse = ApiResponse<PublicDoctor[]>;
export type DoctorSearchResponse = PaginatedResponse<PublicDoctor>;
export type DoctorSuggestionsResponse = ApiResponse<DoctorSuggestionsData>;
export type DoctorLocationsResponse = ApiResponse<string[]>;
