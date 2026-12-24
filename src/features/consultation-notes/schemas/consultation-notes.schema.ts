import { z } from "zod";

import {
  CONSULTATION_DOCUMENT_ACCEPTED_MIME_TYPES,
  CONSULTATION_DOCUMENT_MAX_BYTES,
  PRESCRIPTION_TEXT_LIMITS,
} from "@/constants/consultations";

export const consultationNotesSchema = z.object({
  consultationSummary: z
    .string()
    .trim()
    .min(1, "Please enter a consultation summary before saving.")
    .max(
      PRESCRIPTION_TEXT_LIMITS.NOTES_SECTION_MAX,
      `Consultation summary cannot exceed ${PRESCRIPTION_TEXT_LIMITS.NOTES_SECTION_MAX} characters.`
    ),
  clinicalObservations: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.NOTES_SECTION_MAX)
    .optional(),
  patientInstructions: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.NOTES_SECTION_MAX)
    .optional(),
  followUpNotes: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.FOLLOW_UP_INSTRUCTIONS_MAX)
    .optional(),
  visibility: z.enum(["patient_visible", "doctor_draft"]),
});

export type ConsultationNotesFormValues = z.infer<
  typeof consultationNotesSchema
>;

export interface ConsultationDocumentValidationResult {
  valid: boolean;
  error?: string;
}

const EXTENSION_MIME_FALLBACK: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export function validateConsultationDocumentFile(
  file: File | null | undefined
): ConsultationDocumentValidationResult {
  if (!file) {
    return {
      valid: false,
      error: "Please select a document file to upload.",
    };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const resolvedMime = file.type || EXTENSION_MIME_FALLBACK[ext] || "";

  const isSupportedMime = (
    CONSULTATION_DOCUMENT_ACCEPTED_MIME_TYPES as readonly string[]
  ).includes(resolvedMime);

  if (!isSupportedMime) {
    return {
      valid: false,
      error:
        "Unsupported file format. Only PDF, JPEG, or PNG medical documents are accepted.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "The selected file appears empty.",
    };
  }

  if (file.size > CONSULTATION_DOCUMENT_MAX_BYTES) {
    return {
      valid: false,
      error: "Document file size must be 10 MB or smaller.",
    };
  }

  return { valid: true };
}
