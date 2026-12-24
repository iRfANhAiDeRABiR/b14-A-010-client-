import { z } from "zod";

import { MAX_CONSULTATION_FEE_BDT } from "@/constants/schedule";
import {
  getDhakaTodayDateString,
  isPastDhakaDateTime,
  isValidDateString,
  isValidHHmm,
  parseHHmmToMinutes,
} from "@/features/schedule/utils/schedule-date.utils";
import type { ConsultationMode } from "@/types";

export interface SlotFormSchemaOptions {
  supportedModes?: readonly ConsultationMode[];
  getReferenceNow?: () => Date;
}

export function createSlotFormSchema(options: SlotFormSchemaOptions = {}) {
  const allowedModes: readonly ConsultationMode[] =
    options.supportedModes && options.supportedModes.length > 0
      ? options.supportedModes
      : ["In-Person", "Online"];
  const getNow = options.getReferenceNow ?? (() => new Date());

  return z
    .object({
      date: z
        .string()
        .trim()
        .min(1, "Please select a consultation date.")
        .refine(isValidDateString, {
          message: "Please select a valid consultation date.",
        }),
      startTime: z
        .string()
        .trim()
        .min(1, "Please select a start time.")
        .refine(isValidHHmm, {
          message: "Please enter a valid start time.",
        }),
      endTime: z
        .string()
        .trim()
        .min(1, "Please select an end time.")
        .refine(isValidHHmm, {
          message: "Please enter a valid end time.",
        }),
      consultationFee: z
        .number({ message: "Please enter a valid consultation fee." })
        .finite("Please enter a valid consultation fee.")
        .min(0, "Consultation fee cannot be negative.")
        .max(
          MAX_CONSULTATION_FEE_BDT,
          `Consultation fee cannot exceed ৳${MAX_CONSULTATION_FEE_BDT.toLocaleString("en-US")}.`
        ),
      consultationMode: z.enum(["In-Person", "Online"], {
        message: "Please select a consultation mode.",
      }),
    })
    .superRefine((values, ctx) => {
      const now = getNow();
      const todayDhaka = getDhakaTodayDateString(now);

      if (isValidDateString(values.date) && values.date < todayDhaka) {
        ctx.addIssue({
          code: "custom",
          path: ["date"],
          message: "Please select today or a future consultation date.",
        });
      }

      const startMins = parseHHmmToMinutes(values.startTime);
      const endMins = parseHHmmToMinutes(values.endTime);

      if (startMins !== null && endMins !== null && endMins <= startMins) {
        ctx.addIssue({
          code: "custom",
          path: ["endTime"],
          message: "End time must be later than start time.",
        });
      }

      if (
        isValidDateString(values.date) &&
        values.date >= todayDhaka &&
        isValidHHmm(values.startTime) &&
        isPastDhakaDateTime(values.date, values.startTime, now)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["startTime"],
          message: "Please select a future consultation time.",
        });
      }

      if (!allowedModes.includes(values.consultationMode)) {
        ctx.addIssue({
          code: "custom",
          path: ["consultationMode"],
          message: "This consultation mode is unavailable for your profile.",
        });
      }
    });
}

export type SlotFormValues = z.infer<ReturnType<typeof createSlotFormSchema>>;
