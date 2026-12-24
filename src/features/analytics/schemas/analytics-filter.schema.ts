import { z } from "zod";

import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";

export const analyticsPeriodPresetSchema = z.enum([
  "today",
  "last7days",
  "last30days",
  "thisMonth",
  "previousMonth",
  "last6months",
  "thisYear",
  "allTime",
  "custom",
]);

export const analyticsGroupBySchema = z.enum(["day", "week", "month"]);

export const analyticsCustomRangeSchema = z
  .object({
    dateFrom: z
      .string()
      .trim()
      .min(1, "Please choose a start date.")
      .refine(isValidDateString, {
        message: "Start date must be a valid calendar date.",
      }),
    dateTo: z
      .string()
      .trim()
      .min(1, "Please choose an end date.")
      .refine(isValidDateString, {
        message: "End date must be a valid calendar date.",
      }),
  })
  .superRefine((values, ctx) => {
    if (
      isValidDateString(values.dateFrom) &&
      isValidDateString(values.dateTo) &&
      values.dateFrom > values.dateTo
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["dateTo"],
        message: "End date must not be earlier than start date.",
      });
    }
  });

export type AnalyticsCustomRangeValues = z.infer<
  typeof analyticsCustomRangeSchema
>;
