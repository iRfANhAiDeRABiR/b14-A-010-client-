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

export type DoctorReviewSortOption = "recent" | "highest" | "lowest";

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
  image?: string | null;
  category?: string;
  phone?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  consultationModes?: ConsultationMode[];
}

export interface DoctorEducationItem {
  degree: string;
  specialization?: string;
  institution: string;
  year?: number | string;
}

export interface DoctorExperienceItem {
  position: string;
  institution: string;
  department?: string;
  startYear?: number | string;
  endYear?: number | string | null;
  summary?: string;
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

export interface DoctorDetail extends PublicDoctor {
  registrationNumber?: string | null;
  biography?: string | null;
  clinicalInterests?: string[];
  medicalConditions?: string[];
  education?: DoctorEducationItem[];
  experienceHistory?: DoctorExperienceItem[];
  languages?: string[];
  additionalClinics?: DoctorClinicSummary[];
}

export interface DoctorReviewItem {
  id: string;
  patientName: string;
  patientAvatar?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  isVerifiedConsultation?: boolean;
}

export interface DoctorRatingDistributionItem {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface DoctorReviewSummary {
  averageRating: number | null;
  totalReviews: number;
  distribution: DoctorRatingDistributionItem[];
}

export interface DoctorReviewsResponse extends PaginatedResponse<DoctorReviewItem> {
  summary?: DoctorReviewSummary;
}

export interface DoctorSearchParams {
  search?: string;
  condition?: string;
  department?: string;
  location?: string;
  clinicId?: string;
  excludeId?: string;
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
  clinicId?: string;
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
export type DoctorDetailResponse = ApiResponse<DoctorDetail>;
export type RelatedDoctorsResponse = ApiResponse<PublicDoctor[]>;
export type DoctorSearchResponse = PaginatedResponse<PublicDoctor>;
export type DoctorSuggestionsResponse = ApiResponse<DoctorSuggestionsData>;
export type DoctorLocationsResponse = ApiResponse<string[]>;
