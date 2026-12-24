import { z } from "zod";

import {
  getSupportTopicLabel,
  OTHER_SUBJECT_SLUG,
  SUPPORT_TOPIC_OPTIONS,
} from "@/features/contact/constants/support-topics";

export const CONTACT_FIELD_LIMITS = {
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  SUBJECT_MAX: 150,
  MESSAGE_MAX: 2000,
} as const;

const VALID_TOPIC_SLUGS = new Set<string>(
  SUPPORT_TOPIC_OPTIONS.map((item) => item.slug)
);

export const contactFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Please enter your full name.")
      .max(
        CONTACT_FIELD_LIMITS.NAME_MAX,
        `Full name must be ${CONTACT_FIELD_LIMITS.NAME_MAX} characters or fewer.`
      ),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email address.")
      .max(
        CONTACT_FIELD_LIMITS.EMAIL_MAX,
        `Email address must be ${CONTACT_FIELD_LIMITS.EMAIL_MAX} characters or fewer.`
      )
      .email("Please enter a valid email address."),
    subjectCategory: z
      .string()
      .trim()
      .min(1, "Please select a support subject.")
      .refine((value) => VALID_TOPIC_SLUGS.has(value), {
        message: "Please select a valid support subject.",
      }),
    customSubject: z
      .string()
      .trim()
      .max(
        CONTACT_FIELD_LIMITS.SUBJECT_MAX,
        `Custom subject must be ${CONTACT_FIELD_LIMITS.SUBJECT_MAX} characters or fewer.`
      )
      .optional(),
    message: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: "Please enter a message describing how we can help.",
      })
      .refine((value) => value.trim().length <= CONTACT_FIELD_LIMITS.MESSAGE_MAX, {
        message: `Message must be ${CONTACT_FIELD_LIMITS.MESSAGE_MAX.toLocaleString("en-US")} characters or fewer.`,
      }),
  })
  .superRefine((values, ctx) => {
    if (values.subjectCategory === OTHER_SUBJECT_SLUG) {
      if (!values.customSubject || values.customSubject.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please describe your subject when selecting Other.",
          path: ["customSubject"],
        });
      }
    }
  });

export type ContactFormSchemaValues = z.infer<typeof contactFormSchema>;

/**
 * Resolves the final clean `subject` string sent to `POST /api/contact`.
 */
export function resolveSubmittedSubject(values: ContactFormSchemaValues): string {
  if (values.subjectCategory === OTHER_SUBJECT_SLUG) {
    return (values.customSubject ?? "").trim();
  }

  return getSupportTopicLabel(values.subjectCategory) ?? values.subjectCategory;
}
