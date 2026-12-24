import { z } from "zod";

import {
  getDhakaTodayDateString,
  isValidDateString,
} from "@/features/schedule/utils/schedule-date.utils";

export function createAdminDateRangeSchema(disallowFuture = true) {
  return z
    .object({
      startDate: z
        .string()
        .trim()
        .min(1, "Start date is required.")
        .refine(isValidDateString, {
          message: "Start date must be a valid calendar date.",
        }),
      endDate: z
        .string()
        .trim()
        .min(1, "End date is required.")
        .refine(isValidDateString, {
          message: "End date must be a valid calendar date.",
        }),
    })
    .superRefine((values, ctx) => {
      if (
        isValidDateString(values.startDate) &&
        isValidDateString(values.endDate) &&
        values.startDate > values.endDate
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "Start date cannot occur after the end date.",
        });
      }

      if (disallowFuture) {
        const todayStr = getDhakaTodayDateString();
        if (values.startDate > todayStr) {
          ctx.addIssue({
            code: "custom",
            path: ["startDate"],
            message: "Start date cannot be in the future.",
          });
        }
        if (values.endDate > todayStr) {
          ctx.addIssue({
            code: "custom",
            path: ["endDate"],
            message: "End date cannot be in the future.",
          });
        }
      }
    });
}

export const adminAmountFilterSchema = z
  .object({
    minAmount: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === undefined || val === "" ? undefined : val))
      .refine(
        (val) => {
          if (val === undefined) {
            return true;
          }
          const num = Number(val);
          return Number.isFinite(num) && num >= 0;
        },
        { message: "Minimum amount must be a non-negative number." }
      ),
    maxAmount: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === undefined || val === "" ? undefined : val))
      .refine(
        (val) => {
          if (val === undefined) {
            return true;
          }
          const num = Number(val);
          return Number.isFinite(num) && num >= 0;
        },
        { message: "Maximum amount must be a non-negative number." }
      ),
  })
  .superRefine((values, ctx) => {
    if (values.minAmount !== undefined && values.maxAmount !== undefined) {
      const min = Number(values.minAmount);
      const max = Number(values.maxAmount);
      if (min > max) {
        ctx.addIssue({
          code: "custom",
          path: ["maxAmount"],
          message: "Minimum amount cannot exceed maximum amount.",
        });
      }
    }
  });

export const updateTicketStatusSchema = z.object({
  status: z.enum(["open", "in-progress", "resolved"], {
    message: "Please choose a valid ticket status.",
  }),
  note: z
    .string()
    .trim()
    .max(500, "Resolution note cannot exceed 500 characters.")
    .optional(),
});

export type UpdateTicketStatusFormValues = z.infer<
  typeof updateTicketStatusSchema
>;
