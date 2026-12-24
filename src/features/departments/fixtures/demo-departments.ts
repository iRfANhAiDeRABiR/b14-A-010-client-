import type { MedicalDepartment } from "@/features/departments/types/department.types";

/**
 * Isolated development-only preview fixtures.
 * Only rendered when NODE_ENV === "development" AND NEXT_PUBLIC_ENABLE_DEMO_DATA === "true".
 * Note: doctorCount is intentionally omitted (undefined) in preview fixtures to avoid fabricated counts.
 */
export const DEMO_DEPARTMENTS: readonly MedicalDepartment[] = [
  {
    id: "preview-dept-cardiology",
    name: "Cardiology",
    slug: "cardiology",
    description: "Heart and cardiovascular care.",
    icon: "heart-pulse",
    isActive: true,
  },
  {
    id: "preview-dept-neurology",
    name: "Neurology",
    slug: "neurology",
    description: "Brain and nervous system care.",
    icon: "brain",
    isActive: true,
  },
  {
    id: "preview-dept-pediatrics",
    name: "Pediatrics",
    slug: "pediatrics",
    description: "Dedicated healthcare for infants, children, and adolescents.",
    icon: "baby",
    isActive: true,
  },
  {
    id: "preview-dept-dermatology",
    name: "Dermatology",
    slug: "dermatology",
    description: "Skin, hair, and nail care.",
    icon: "sparkles",
    isActive: true,
  },
  {
    id: "preview-dept-orthopedics",
    name: "Orthopedics",
    slug: "orthopedics",
    description: "Bone, joint, spine, and muscle care.",
    icon: "bone",
    isActive: true,
  },
  {
    id: "preview-dept-general-medicine",
    name: "General Medicine",
    slug: "general-medicine",
    description: "Primary care and general health consultations.",
    icon: "stethoscope",
    isActive: true,
  },
] as const;
