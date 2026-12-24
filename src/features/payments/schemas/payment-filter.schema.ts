import { z } from "zod";

import { isValidDateString } from "@/features/appointments/utils/availability.utils";

export const PAYMENT_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export const DEFAULT_PAYMENT_PAGE = 1;
export const DEFAULT_PAYMENT_LIMIT = 10;

export const paymentDateRangeSchema = z
  .object({
    dateFrom: z
      .string()
      .optional()
      .refine((value) => !value || isValidDateString(value), {
        message: "Start date must use YYYY-MM-DD format.",
      }),
    dateTo: z
      .string()
      .optional()
      .refine((value) => !value || isValidDateString(value), {
        message: "End date must use YYYY-MM-DD format.",
      }),
  })
  .refine(
    (values) => {
      if (values.dateFrom && values.dateTo) {
        return values.dateFrom <= values.dateTo;
      }
      return true;
    },
    {
      message: "Start date cannot be later than end date.",
      path: ["dateFrom"],
    }
  );

export const paymentFilterSchema = z.object({
  search: z.string().trim().max(100).optional(),
  paymentStatus: z.enum(["Paid", "Unpaid"]).optional(),
  gatewayStatus: z
    .enum([
      "PENDING",
      "PROCESSING",
      "SUCCESS",
      "FAILED",
      "CANCELLED",
      "EXPIRED",
      "REQUIRES_RECONCILIATION",
    ])
    .optional(),
  datePreset: z
    .enum([
      "all",
      "today",
      "last_7_days",
      "last_30_days",
      "this_month",
      "previous_month",
      "custom",
    ])
    .optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sort: z
    .enum(["newest", "oldest", "amount_desc", "amount_asc"])
    .default("newest"),
  page: z.number().int().min(1).default(DEFAULT_PAYMENT_PAGE),
  limit: z.number().int().min(10).max(50).default(DEFAULT_PAYMENT_LIMIT),
});
