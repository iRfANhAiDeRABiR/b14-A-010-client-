import { z } from "zod";

import type { ConsultationMode } from "@/types";
import type { VerificationDocumentCategory } from "@/features/operator/types/operator.types";

export const OPERATOR_FIELD_LIMITS = {
  TITLE_MAX: 80,
  SPECIALIZATION_MAX: 100,
  REGISTRATION_MAX: 60,
  BIO_MAX: 1500,
  EXPERIENCE_MAX: 65,
  CONSULTATION_FEE_MAX: 100_000,
  CITY_MAX: 80,
  CLINIC_ADDRESS_MAX: 200,
  MIN_GRADUATION_YEAR: 1960,
} as const;

export const DOCUMENT_UPLOAD_CONSTRAINTS = {
  MAX_SIZE_BYTES: 10 * 1024 * 1024, // 10 MB
  MAX_SIZE_MB: 10,
  ALLOWED_MIME_TYPES: [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ] as const,
  ALLOWED_EXTENSIONS: [".pdf", ".jpg", ".jpeg", ".png"] as const,
} as const;

export const DOCUMENT_CATEGORY_OPTIONS: readonly {
  value: VerificationDocumentCategory;
  label: string;
}[] = [
  { value: "medical_license", label: "Medical Registration License (BMDC)" },
  { value: "professional_certificate", label: "Professional Certificate" },
  { value: "degree_certificate", label: "Educational Qualification Certificate" },
  { value: "other_credential", label: "Other Verification Document" },
] as const;

export const PROFESSIONAL_TITLE_SUGGESTIONS = [
  "Medical Officer",
  "Specialist",
  "Consultant",
  "Senior Consultant",
  "Associate Professor",
  "Professor",
] as const;

const CURRENT_YEAR = new Date().getFullYear();

export const qualificationEntrySchema = z.object({
  degree: z
    .string()
    .trim()
    .min(1, "Degree name is required (e.g., MBBS, FCPS, MD).")
    .max(80, "Degree name must be 80 characters or fewer."),
  specialization: z
    .string()
    .trim()
    .max(100, "Specialization must be 100 characters or fewer.")
    .optional(),
  institution: z
    .string()
    .trim()
    .min(1, "Institution name is required.")
    .max(150, "Institution name must be 150 characters or fewer."),
  year: z
    .number({ message: "Enter a valid completion year." })
    .int("Completion year must be a whole number.")
    .min(
      OPERATOR_FIELD_LIMITS.MIN_GRADUATION_YEAR,
      `Year must be ${OPERATOR_FIELD_LIMITS.MIN_GRADUATION_YEAR} or later.`
    )
    .max(CURRENT_YEAR, `Year cannot be later than ${CURRENT_YEAR}.`),
});

export const uploadedDocumentSchema = z.object({
  id: z.string().min(1),
  category: z.enum([
    "medical_license",
    "professional_certificate",
    "degree_certificate",
    "other_credential",
  ]),
  fileName: z.string().min(1),
  fileSize: z.number().nonnegative(),
  mimeType: z.string().min(1),
  uploadedAt: z.string().optional(),
});

const CONSULTATION_MODES: readonly ConsultationMode[] = ["In-Person", "Online"];

export const operatorApplicationSchema = z.object({
  // Step 1: Professional Information
  professionalTitle: z
    .string()
    .trim()
    .min(2, "Professional title is required.")
    .max(OPERATOR_FIELD_LIMITS.TITLE_MAX),
  departmentId: z.string().trim().min(1, "Please select a medical department."),
  specialization: z
    .string()
    .trim()
    .min(2, "Primary medical specialization is required.")
    .max(OPERATOR_FIELD_LIMITS.SPECIALIZATION_MAX),
  experience: z
    .number({ message: "Enter years of clinical experience." })
    .min(0, "Experience cannot be negative.")
    .max(
      OPERATOR_FIELD_LIMITS.EXPERIENCE_MAX,
      `Experience cannot exceed ${OPERATOR_FIELD_LIMITS.EXPERIENCE_MAX} years.`
    ),
  registrationNumber: z
    .string()
    .trim()
    .min(3, "Medical registration number is required.")
    .max(OPERATOR_FIELD_LIMITS.REGISTRATION_MAX)
    .regex(
      /^[A-Za-z0-9\s\-/]+$/,
      "Use letters, numbers, hyphens, or slashes only."
    ),
  biography: z
    .string()
    .trim()
    .min(20, "Please provide a brief professional biography (at least 20 characters).")
    .max(
      OPERATOR_FIELD_LIMITS.BIO_MAX,
      `Professional biography must be ${OPERATOR_FIELD_LIMITS.BIO_MAX} characters or fewer.`
    ),
  medicalConditionsText: z.string().max(400).optional(),

  // Step 2: Education & Qualifications
  qualifications: z
    .array(qualificationEntrySchema)
    .min(1, "Add at least one medical degree or qualification."),

  // Step 3: Clinic & Consultation Information
  clinicId: z.string().trim().optional(),
  clinicRequestName: z.string().trim().max(120).optional(),
  clinicAddress: z
    .string()
    .trim()
    .max(OPERATOR_FIELD_LIMITS.CLINIC_ADDRESS_MAX)
    .optional(),
  city: z
    .string()
    .trim()
    .min(1, "Please select or enter your practice city.")
    .max(OPERATOR_FIELD_LIMITS.CITY_MAX),
  consultationFee: z
    .number({ message: "Enter a valid consultation fee in BDT." })
    .min(0, "Consultation fee cannot be negative.")
    .max(
      OPERATOR_FIELD_LIMITS.CONSULTATION_FEE_MAX,
      `Consultation fee cannot exceed ৳${OPERATOR_FIELD_LIMITS.CONSULTATION_FEE_MAX.toLocaleString("en-US")}.`
    ),
  consultationModes: z
    .array(z.enum(["In-Person", "Online"] as [ConsultationMode, ...ConsultationMode[]]))
    .min(1, "Select at least one consultation mode.")
    .refine(
      (modes) => modes.every((mode) => CONSULTATION_MODES.includes(mode)),
      "Select valid consultation modes."
    ),

  // Step 4: Protected Verification Documents
  documents: z
    .array(uploadedDocumentSchema)
    .min(1, "Upload at least one medical license or verification certificate."),

  // Step 5: Final Declaration
  confirmAccuracy: z.boolean().refine((val) => val === true, {
    message: "Please confirm the accuracy of your information and documents.",
  }),
});

export type OperatorApplicationFormValues = z.infer<
  typeof operatorApplicationSchema
>;

export function validateVerificationDocumentFile(
  file: File | null | undefined
): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Please select a verification document." };
  }

  const mime = file.type.toLowerCase();
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = DOCUMENT_UPLOAD_CONSTRAINTS.ALLOWED_EXTENSIONS.some(
    (ext) => lowerName.endsWith(ext)
  );
  const hasAllowedMime = (
    DOCUMENT_UPLOAD_CONSTRAINTS.ALLOWED_MIME_TYPES as readonly string[]
  ).includes(mime);

  if (!hasAllowedMime || !hasAllowedExt) {
    return {
      valid: false,
      error: "Unsupported file type. Upload a PDF, JPEG, or PNG document.",
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "The selected document appears to be empty." };
  }

  if (file.size > DOCUMENT_UPLOAD_CONSTRAINTS.MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Document must be smaller than ${DOCUMENT_UPLOAD_CONSTRAINTS.MAX_SIZE_MB} MB.`,
    };
  }

  return { valid: true };
}

export function parseConditionsList(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ).slice(0, 15);
}
