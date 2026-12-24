import type { ApiResponse } from "@/types";
import type { MedicalDepartment } from "@/features/departments/types/department.types";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";

export interface HomepageMetrics {
  completedConsultations: number;
  verifiedDoctors: number;
  activeDepartments: number;
  satisfactionPercentage: number | null;
  averageRating: number | null;
  ratingCount: number;
}

export interface PublicTestimonial {
  id: string;
  displayName: string;
  avatar?: string | null;
  rating: number;
  comment: string;
  department?: string | null;
  verifiedConsultation?: boolean;
  createdAt?: string | null;
}

export interface HomepageOverviewData {
  metrics: HomepageMetrics | null;
  testimonials: PublicTestimonial[];
  featuredDoctors?: PublicDoctor[];
  departments?: MedicalDepartment[];
}

export type HomepageOverviewResponse = ApiResponse<HomepageOverviewData>;

export interface PartnerClinicSummary {
  id: string;
  name: string;
  category:
    | "Specialist Clinic"
    | "General Hospital"
    | "Diagnostic Center"
    | "Telehealth Provider";
  city: string;
  departments: string[];
  summary: string;
  image?: string | null;
  isIllustrative?: boolean;
}
