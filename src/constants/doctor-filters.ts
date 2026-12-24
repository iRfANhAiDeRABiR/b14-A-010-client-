import type { ConsultationMode } from "@/types";
import type { DoctorSortOption } from "@/features/doctors/types/doctor.types";

export const DEFAULT_DOCTOR_PAGE = 1;
export const DEFAULT_DOCTOR_LIMIT = 12;
export const DEFAULT_DOCTOR_SORT: DoctorSortOption = "rating";

export const DOCTOR_PAGE_SIZE_OPTIONS = [12, 24, 48] as const;
export type DoctorPageSize = (typeof DOCTOR_PAGE_SIZE_OPTIONS)[number];

export const DOCTOR_FEE_SLIDER_BOUNDS = {
  MIN: 0,
  MAX: 5000,
  STEP: 100,
} as const;

export const MAX_ALLOWED_CONSULTATION_FEE = 1_000_000;

export const DOCTOR_VIEW_STORAGE_KEY = "caresync-doctor-view" as const;

export const DOCTOR_SORT_OPTIONS: readonly {
  value: DoctorSortOption;
  label: string;
}[] = [
  { value: "rating", label: "Highest Rated" },
  { value: "fee_asc", label: "Consultation Fee — Low to High" },
  { value: "fee_desc", label: "Consultation Fee — High to Low" },
  { value: "experience_desc", label: "Most Experienced" },
  { value: "reviews_desc", label: "Most Reviewed" },
] as const;

export const CONSULTATION_MODE_OPTIONS: readonly {
  value: ConsultationMode | "all";
  label: string;
}[] = [
  { value: "all", label: "All Consultations" },
  { value: "In-Person", label: "In-Person" },
  { value: "Online", label: "Online" },
] as const;

export const RATING_FILTER_OPTIONS: readonly {
  value: number | null;
  label: string;
}[] = [
  { value: null, label: "Any Rating" },
  { value: 4.5, label: "4.5 & above" },
  { value: 4.0, label: "4.0 & above" },
  { value: 3.5, label: "3.5 & above" },
] as const;

export const COMMON_MEDICAL_CONDITIONS: readonly {
  label: string;
  department: string;
}[] = [
  { label: "Hypertension & Blood Pressure", department: "Cardiology" },
  { label: "Chest Pain & Heart Rhythm", department: "Cardiology" },
  { label: "Migraine & Chronic Headache", department: "Neurology" },
  { label: "Stroke Recovery & Neuropathy", department: "Neurology" },
  { label: "Child Fever & Immunization", department: "Pediatrics" },
  { label: "Pediatric Nutrition & Growth", department: "Pediatrics" },
  { label: "Acne, Eczema & Skin Allergy", department: "Dermatology" },
  { label: "Hair Loss & Scalp Care", department: "Dermatology" },
  { label: "Knee, Joint & Arthritis Pain", department: "Orthopedics" },
  { label: "Back Pain & Spine Care", department: "Orthopedics" },
  { label: "Diabetes & Thyroid Management", department: "General Medicine" },
  { label: "Fever, Flu & Preventive Checkup", department: "General Medicine" },
] as const;
