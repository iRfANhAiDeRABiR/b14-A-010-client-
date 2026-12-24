import { z } from "zod";

import {
  DEFAULT_DOCTOR_LIMIT,
  DEFAULT_DOCTOR_PAGE,
  DEFAULT_DOCTOR_SORT,
  DOCTOR_PAGE_SIZE_OPTIONS,
  MAX_ALLOWED_CONSULTATION_FEE,
} from "@/constants/doctor-filters";
import type { ConsultationMode } from "@/types";
import type {
  DoctorFilters,
  DoctorSortOption,
} from "@/features/doctors/types/doctor.types";

export const DOCTOR_SORT_VALUES = [
  "rating",
  "fee_asc",
  "fee_desc",
  "experience_desc",
  "reviews_desc",
] as const satisfies readonly DoctorSortOption[];

export const CONSULTATION_MODE_VALUES = [
  "Online",
  "In-Person",
] as const satisfies readonly ConsultationMode[];

export const doctorSortSchema = z.enum(DOCTOR_SORT_VALUES);

export const consultationModeSchema = z.enum(CONSULTATION_MODE_VALUES);

export const feeAmountSchema = z
  .number({ message: "Consultation fee must be a valid number." })
  .finite("Consultation fee must be a valid number.")
  .min(0, "Consultation fee cannot be negative.")
  .max(
    MAX_ALLOWED_CONSULTATION_FEE,
    `Consultation fee cannot exceed ৳${MAX_ALLOWED_CONSULTATION_FEE.toLocaleString("en-US")}.`
  );

export const feeRangeInputSchema = z
  .object({
    minFee: feeAmountSchema.optional(),
    maxFee: feeAmountSchema.optional(),
  })
  .refine(
    (data) =>
      data.minFee === undefined ||
      data.maxFee === undefined ||
      data.minFee <= data.maxFee,
    {
      message: "Minimum consultation fee cannot exceed maximum fee.",
      path: ["minFee"],
    }
  );

export const doctorFiltersSchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    condition: z.string().trim().max(100).optional(),
    department: z.string().trim().max(80).optional(),
    location: z.string().trim().max(80).optional(),
    minFee: feeAmountSchema.optional(),
    maxFee: feeAmountSchema.optional(),
    mode: consultationModeSchema.optional(),
    minRating: z.number().finite().min(1).max(5).optional(),
    sort: doctorSortSchema.default(DEFAULT_DOCTOR_SORT),
    page: z.number().int().min(1).default(DEFAULT_DOCTOR_PAGE),
    limit: z
      .number()
      .int()
      .refine(
        (value): value is (typeof DOCTOR_PAGE_SIZE_OPTIONS)[number] =>
          (DOCTOR_PAGE_SIZE_OPTIONS as readonly number[]).includes(value),
        "Unsupported page size."
      )
      .default(DEFAULT_DOCTOR_LIMIT),
  })
  .refine(
    (data) =>
      data.minFee === undefined ||
      data.maxFee === undefined ||
      data.minFee <= data.maxFee,
    {
      message: "Minimum consultation fee cannot exceed maximum fee.",
      path: ["minFee"],
    }
  );

export interface FeeRangeValidationResult {
  valid: boolean;
  minFee?: number;
  maxFee?: number;
  error?: string;
}

/**
 * Validates raw text inputs for minimum and maximum consultation fees.
 * Empty strings are valid (meaning unbounded on that side).
 */
export function validateFeeRangeInputs(
  rawMin: string,
  rawMax: string
): FeeRangeValidationResult {
  const minTrimmed = rawMin.trim();
  const maxTrimmed = rawMax.trim();

  let parsedMin: number | undefined;
  let parsedMax: number | undefined;

  if (minTrimmed !== "") {
    const num = Number(minTrimmed);
    if (!Number.isFinite(num)) {
      return {
        valid: false,
        error: "Minimum consultation fee must be a valid number.",
      };
    }
    const check = feeAmountSchema.safeParse(num);
    if (!check.success) {
      return {
        valid: false,
        error:
          check.error.issues[0]?.message ??
          "Invalid minimum consultation fee.",
      };
    }
    parsedMin = Math.round(check.data);
  }

  if (maxTrimmed !== "") {
    const num = Number(maxTrimmed);
    if (!Number.isFinite(num)) {
      return {
        valid: false,
        error: "Maximum consultation fee must be a valid number.",
      };
    }
    const check = feeAmountSchema.safeParse(num);
    if (!check.success) {
      return {
        valid: false,
        error:
          check.error.issues[0]?.message ??
          "Invalid maximum consultation fee.",
      };
    }
    parsedMax = Math.round(check.data);
  }

  const rangeCheck = feeRangeInputSchema.safeParse({
    minFee: parsedMin,
    maxFee: parsedMax,
  });

  if (!rangeCheck.success) {
    return {
      valid: false,
      error:
        rangeCheck.error.issues[0]?.message ??
        "Minimum consultation fee cannot exceed maximum fee.",
    };
  }

  return {
    valid: true,
    minFee: parsedMin,
    maxFee: parsedMax,
  };
}

export function normalizeConsultationMode(
  raw: string | null | undefined
): ConsultationMode | undefined {
  if (!raw) {
    return undefined;
  }

  const normalized = raw.trim().toLowerCase();
  if (normalized === "online") {
    return "Online";
  }
  if (normalized === "in-person" || normalized === "in person" || normalized === "inperson") {
    return "In-Person";
  }

  return undefined;
}

export function normalizeDoctorSort(
  raw: string | null | undefined
): DoctorSortOption {
  if (!raw) {
    return DEFAULT_DOCTOR_SORT;
  }

  const parsed = doctorSortSchema.safeParse(raw.trim());
  return parsed.success ? parsed.data : DEFAULT_DOCTOR_SORT;
}

export function normalizePositivePage(raw: string | null | undefined): number {
  if (!raw) {
    return DEFAULT_DOCTOR_PAGE;
  }

  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return DEFAULT_DOCTOR_PAGE;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return DEFAULT_DOCTOR_PAGE;
  }

  return parsed;
}

export function normalizePageLimit(raw: string | null | undefined): number {
  if (!raw) {
    return DEFAULT_DOCTOR_LIMIT;
  }

  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return DEFAULT_DOCTOR_LIMIT;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if ((DOCTOR_PAGE_SIZE_OPTIONS as readonly number[]).includes(parsed)) {
    return parsed;
  }

  return DEFAULT_DOCTOR_LIMIT;
}

export function normalizeMinRating(
  raw: string | null | undefined
): number | undefined {
  if (!raw) {
    return undefined;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
    return undefined;
  }

  return Math.round(parsed * 10) / 10;
}

export function normalizeCleanText(
  raw: string | null | undefined,
  maxLength = 100
): string | undefined {
  if (!raw) {
    return undefined;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }

  return trimmed.slice(0, maxLength);
}

export function createDefaultDoctorFilters(): DoctorFilters {
  return {
    sort: DEFAULT_DOCTOR_SORT,
    page: DEFAULT_DOCTOR_PAGE,
    limit: DEFAULT_DOCTOR_LIMIT,
  };
}
