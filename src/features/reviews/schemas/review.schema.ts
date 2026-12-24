import { z } from "zod";

export const REVIEW_FIELD_LIMITS = {
  COMMENT_MAX: 1000,
} as const;

export const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export const reviewFormSchema = z.object({
  rating: z
    .number({ message: "Please select a rating between 1 and 5 stars." })
    .int("Rating must be a whole number.")
    .min(1, "Please select a rating between 1 and 5 stars.")
    .max(5, "Rating cannot exceed 5 stars."),
  comment: z
    .string()
    .refine((value) => value.trim().length <= REVIEW_FIELD_LIMITS.COMMENT_MAX, {
      message: `Feedback must be ${REVIEW_FIELD_LIMITS.COMMENT_MAX} characters or fewer.`,
    })
    .optional(),
});

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;
