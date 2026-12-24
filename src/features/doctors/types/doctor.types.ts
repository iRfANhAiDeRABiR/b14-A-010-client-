import type {
  ApiResponse,
  ConsultationMode,
  PaginatedResponse,
} from "@/types";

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
  consultationFee: number;
  feeVariesBySlot?: boolean;
  consultationModes: ConsultationMode[];
  averageRating: number | null;
  totalReviews: number;
  isVerified: boolean;
}

export interface DoctorSearchParams {
  search?: string;
  department?: string;
  location?: string;
  minFee?: number;
  maxFee?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export type FeaturedDoctorsResponse = ApiResponse<PublicDoctor[]>;
export type DoctorSearchResponse = PaginatedResponse<PublicDoctor>;
