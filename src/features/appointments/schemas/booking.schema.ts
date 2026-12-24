import { z } from "zod";

import { BOOKING_FIELD_LIMITS } from "@/constants/appointment";
import { isValidDateString } from "@/features/appointments/utils/availability.utils";
import type { ConsultationMode } from "@/types";

const CONSULTATION_MODES: readonly [ConsultationMode, ...ConsultationMode[]] = [
  "In-Person",
  "Online",
];

export const bookingFormSchema = z.object({
  consultationMode: z.enum(CONSULTATION_MODES, {
    message: "Please choose a supported consultation mode.",
  }),
  appointmentDate: z
    .string()
    .trim()
    .refine((value) => isValidDateString(value), {
      message: "Please select a valid appointment date.",
    }),
  slotId: z
    .string()
    .trim()
    .min(1, "Please select an available appointment time."),
  symptoms: z
    .string()
    .refine((value) => value.trim().length >= BOOKING_FIELD_LIMITS.SYMPTOMS_MIN, {
      message: `Please describe the reason for your consultation (at least ${BOOKING_FIELD_LIMITS.SYMPTOMS_MIN} characters).`,
    })
    .refine((value) => value.trim().length <= BOOKING_FIELD_LIMITS.SYMPTOMS_MAX, {
      message: `Reason for consultation must be ${BOOKING_FIELD_LIMITS.SYMPTOMS_MAX} characters or fewer.`,
    }),
  medicalHistory: z
    .string()
    .refine(
      (value) => value.trim().length <= BOOKING_FIELD_LIMITS.MEDICAL_HISTORY_MAX,
      {
        message: `Relevant medical history must be ${BOOKING_FIELD_LIMITS.MEDICAL_HISTORY_MAX} characters or fewer.`,
      }
    )
    .optional(),
  confirmationAccepted: z.boolean().refine((value) => value === true, {
    message:
      "Please confirm that you have reviewed your appointment details and understand payment is required.",
  }),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const BOOKING_STEP_FIELDS = {
  0: ["consultationMode", "appointmentDate", "slotId"] as const,
  1: ["symptoms", "medicalHistory"] as const,
  2: ["confirmationAccepted"] as const,
} as const;
