import { z } from "zod";

import { PRESCRIPTION_TEXT_LIMITS } from "@/constants/consultations";
import {
  getDhakaTodayDateString,
  isValidDateString,
} from "@/features/schedule/utils/schedule-date.utils";

export const prescriptionMedicineSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Medicine name is required for each medication row.")
    .max(
      PRESCRIPTION_TEXT_LIMITS.MEDICINE_NAME_MAX,
      `Medicine name must be ${PRESCRIPTION_TEXT_LIMITS.MEDICINE_NAME_MAX} characters or fewer.`
    ),
  strength: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_META_MAX)
    .optional(),
  dose: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_META_MAX)
    .optional(),
  frequency: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_META_MAX)
    .optional(),
  duration: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_META_MAX)
    .optional(),
  route: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_META_MAX)
    .optional(),
  instructions: z
    .string()
    .trim()
    .max(PRESCRIPTION_TEXT_LIMITS.MEDICINE_INSTRUCTIONS_MAX)
    .optional(),
});

export interface PrescriptionSchemaOptions {
  getReferenceNow?: () => Date;
}

export function createPrescriptionSchema(
  options: PrescriptionSchemaOptions = {}
) {
  const getNow = options.getReferenceNow ?? (() => new Date());

  return z
    .object({
      clinicalAssessment: z
        .string()
        .trim()
        .max(
          PRESCRIPTION_TEXT_LIMITS.CLINICAL_ASSESSMENT_MAX,
          `Clinical assessment cannot exceed ${PRESCRIPTION_TEXT_LIMITS.CLINICAL_ASSESSMENT_MAX} characters.`
        )
        .optional(),
      medicines: z.array(prescriptionMedicineSchema),
      additionalInstructions: z
        .string()
        .trim()
        .max(
          PRESCRIPTION_TEXT_LIMITS.ADDITIONAL_INSTRUCTIONS_MAX,
          `Additional instructions cannot exceed ${PRESCRIPTION_TEXT_LIMITS.ADDITIONAL_INSTRUCTIONS_MAX} characters.`
        )
        .optional(),
      followUpDate: z.string().trim().optional(),
      followUpInstructions: z
        .string()
        .trim()
        .max(
          PRESCRIPTION_TEXT_LIMITS.FOLLOW_UP_INSTRUCTIONS_MAX,
          `Follow-up instructions cannot exceed ${PRESCRIPTION_TEXT_LIMITS.FOLLOW_UP_INSTRUCTIONS_MAX} characters.`
        )
        .optional(),
    })
    .superRefine((values, ctx) => {
      const hasClinicalAssessment = Boolean(values.clinicalAssessment?.trim());
      const hasAdditionalInstructions = Boolean(
        values.additionalInstructions?.trim()
      );
      const hasFollowUp =
        Boolean(values.followUpDate?.trim()) ||
        Boolean(values.followUpInstructions?.trim());

      if (
        values.medicines.length === 0 &&
        !hasClinicalAssessment &&
        !hasAdditionalInstructions &&
        !hasFollowUp
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["clinicalAssessment"],
          message:
            "Enter a clinical assessment, medication, or consultation instruction before continuing.",
        });
      }

      if (values.followUpDate && values.followUpDate.trim().length > 0) {
        if (!isValidDateString(values.followUpDate)) {
          ctx.addIssue({
            code: "custom",
            path: ["followUpDate"],
            message: "Please select a valid follow-up date.",
          });
        } else {
          const todayDhaka = getDhakaTodayDateString(getNow());
          if (values.followUpDate < todayDhaka) {
            ctx.addIssue({
              code: "custom",
              path: ["followUpDate"],
              message: "Follow-up date cannot be in the past.",
            });
          }
        }
      }
    });
}

export type PrescriptionFormValues = z.infer<
  ReturnType<typeof createPrescriptionSchema>
>;
