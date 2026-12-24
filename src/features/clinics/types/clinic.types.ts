import type {
  ApiResponse,
  ConsultationMode,
  PaginatedResponse,
} from "@/types";
import type { DoctorDepartmentSummary } from "@/features/doctors/types/doctor.types";

export type ClinicCategory =
  | "Specialist Clinic"
  | "Hospital"
  | "Diagnostic Center"
  | "Telehealth Provider";

export const CLINIC_CATEGORIES: readonly ClinicCategory[] = [
  "Specialist Clinic",
  "Hospital",
  "Diagnostic Center",
  "Telehealth Provider",
] as const;

export interface PublicClinic {
  id: string;
  name: string;
  category: ClinicCategory;
  description: string;
  image: string | null;
  city: string;
  address: string;
  departments: DoctorDepartmentSummary[];
  availableServices: string[];
  doctorCount?: number;
  consultationModes: ConsultationMode[];
  phone?: string;
  email?: string;
  openingHours?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface ClinicFilters {
  search?: string;
  location?: string;
  department?: string;
  category?: ClinicCategory;
  page: number;
  limit: number;
}

export type ClinicsListResponse = PaginatedResponse<PublicClinic>;
export type ClinicDetailResponse = ApiResponse<PublicClinic>;
