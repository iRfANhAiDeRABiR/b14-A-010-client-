import {
  DEFAULT_DOCTOR_LIMIT,
  DEFAULT_DOCTOR_PAGE,
  DEFAULT_DOCTOR_SORT,
} from "@/constants/doctor-filters";
import {
  normalizeCleanText,
  normalizeConsultationMode,
  normalizeDoctorSort,
  normalizeMinRating,
  normalizePageLimit,
  normalizePositivePage,
  validateFeeRangeInputs,
} from "@/features/doctors/schemas/doctor-filter.schema";
import type { DoctorFilters } from "@/features/doctors/types/doctor.types";
import { formatCurrency } from "@/utils";

export const MANAGED_DOCTOR_QUERY_KEYS = [
  "search",
  "condition",
  "department",
  "location",
  "clinicId",
  "minFee",
  "maxFee",
  "mode",
  "minRating",
  "sort",
  "page",
  "limit",
] as const;

export type ActiveFilterChipKey =
  | "search"
  | "condition"
  | "department"
  | "location"
  | "clinicId"
  | "fee"
  | "mode"
  | "minRating";

export interface ActiveFilterChip {
  key: ActiveFilterChipKey;
  label: string;
  removeLabel: string;
}

export interface ParsedDoctorFiltersResult {
  filters: DoctorFilters;
  feeRangeWarning?: string;
}

type SearchParamsLike = Pick<URLSearchParams, "get" | "toString">;

/**
 * Safely parses URL search parameters into a sanitized DoctorFilters object.
 * Invalid pagination, sort, rating, or fee parameters never throw or break rendering,
 * and invalid fee ranges are excluded from outgoing API filters while surfacing a helpful message.
 */
export function parseDoctorFiltersFromSearchParams(
  searchParams: SearchParamsLike
): ParsedDoctorFiltersResult {
  const search = normalizeCleanText(searchParams.get("search"), 100);
  const condition = normalizeCleanText(searchParams.get("condition"), 100);
  const department = normalizeCleanText(searchParams.get("department"), 80);
  const location = normalizeCleanText(searchParams.get("location"), 80);
  const clinicId = normalizeCleanText(searchParams.get("clinicId"), 80);
  const mode = normalizeConsultationMode(searchParams.get("mode"));
  const minRating = normalizeMinRating(searchParams.get("minRating"));
  const sort = normalizeDoctorSort(searchParams.get("sort"));
  const page = normalizePositivePage(searchParams.get("page"));
  const limit = normalizePageLimit(searchParams.get("limit"));

  const rawMinFee = searchParams.get("minFee") ?? "";
  const rawMaxFee = searchParams.get("maxFee") ?? "";

  let minFee: number | undefined;
  let maxFee: number | undefined;
  let feeRangeWarning: string | undefined;

  if (rawMinFee.trim() !== "" || rawMaxFee.trim() !== "") {
    const feeValidation = validateFeeRangeInputs(rawMinFee, rawMaxFee);
    if (feeValidation.valid) {
      minFee = feeValidation.minFee;
      maxFee = feeValidation.maxFee;
    } else {
      feeRangeWarning = feeValidation.error;
    }
  }

  return {
    filters: {
      ...(search ? { search } : {}),
      ...(condition ? { condition } : {}),
      ...(department ? { department } : {}),
      ...(location ? { location } : {}),
      ...(clinicId ? { clinicId } : {}),
      ...(minFee !== undefined ? { minFee } : {}),
      ...(maxFee !== undefined ? { maxFee } : {}),
      ...(mode ? { mode } : {}),
      ...(minRating !== undefined ? { minRating } : {}),
      sort,
      page,
      limit,
    },
    feeRangeWarning,
  };
}

/**
 * Normalizes a DoctorFilters object into a deterministic canonical shape
 * suitable for TanStack Query keys and API requests.
 */
export function normalizeDoctorFilters(filters: DoctorFilters): DoctorFilters {
  const search = normalizeCleanText(filters.search, 100);
  const condition = normalizeCleanText(filters.condition, 100);
  const department = normalizeCleanText(filters.department, 80);
  const location = normalizeCleanText(filters.location, 80);
  const clinicId = normalizeCleanText(filters.clinicId, 80);
  const mode = filters.mode ? normalizeConsultationMode(filters.mode) : undefined;
  const minRating =
    typeof filters.minRating === "number" &&
    Number.isFinite(filters.minRating) &&
    filters.minRating >= 1 &&
    filters.minRating <= 5
      ? Math.round(filters.minRating * 10) / 10
      : undefined;

  let minFee =
    typeof filters.minFee === "number" &&
    Number.isFinite(filters.minFee) &&
    filters.minFee >= 0
      ? Math.round(filters.minFee)
      : undefined;

  let maxFee =
    typeof filters.maxFee === "number" &&
    Number.isFinite(filters.maxFee) &&
    filters.maxFee >= 0
      ? Math.round(filters.maxFee)
      : undefined;

  if (minFee !== undefined && maxFee !== undefined && minFee > maxFee) {
    minFee = undefined;
    maxFee = undefined;
  }

  const sort = normalizeDoctorSort(filters.sort);
  const page =
    Number.isInteger(filters.page) && filters.page >= 1
      ? filters.page
      : DEFAULT_DOCTOR_PAGE;
  const limit = normalizePageLimit(String(filters.limit));

  return {
    ...(search ? { search } : {}),
    ...(condition ? { condition } : {}),
    ...(department ? { department } : {}),
    ...(location ? { location } : {}),
    ...(clinicId ? { clinicId } : {}),
    ...(minFee !== undefined ? { minFee } : {}),
    ...(maxFee !== undefined ? { maxFee } : {}),
    ...(mode ? { mode } : {}),
    ...(minRating !== undefined ? { minRating } : {}),
    sort,
    page,
    limit,
  };
}

/**
 * Serializes DoctorFilters to a clean URL query string while preserving
 * any unrelated query parameters already present in `existingSearchParams`.
 */
export function serializeDoctorFiltersToQueryString(
  filters: DoctorFilters,
  existingSearchParams?: SearchParamsLike
): string {
  const normalized = normalizeDoctorFilters(filters);
  const nextParams = new URLSearchParams(
    existingSearchParams ? existingSearchParams.toString() : ""
  );

  for (const key of MANAGED_DOCTOR_QUERY_KEYS) {
    nextParams.delete(key);
  }

  if (normalized.search) {
    nextParams.set("search", normalized.search);
  }
  if (normalized.condition) {
    nextParams.set("condition", normalized.condition);
  }
  if (normalized.department) {
    nextParams.set("department", normalized.department);
  }
  if (normalized.location) {
    nextParams.set("location", normalized.location);
  }
  if (normalized.clinicId) {
    nextParams.set("clinicId", normalized.clinicId);
  }
  if (normalized.minFee !== undefined) {
    nextParams.set("minFee", String(normalized.minFee));
  }
  if (normalized.maxFee !== undefined) {
    nextParams.set("maxFee", String(normalized.maxFee));
  }
  if (normalized.mode) {
    nextParams.set("mode", normalized.mode);
  }
  if (normalized.minRating !== undefined) {
    nextParams.set("minRating", String(normalized.minRating));
  }
  if (normalized.sort !== DEFAULT_DOCTOR_SORT) {
    nextParams.set("sort", normalized.sort);
  }
  if (normalized.page > DEFAULT_DOCTOR_PAGE) {
    nextParams.set("page", String(normalized.page));
  }
  if (normalized.limit !== DEFAULT_DOCTOR_LIMIT) {
    nextParams.set("limit", String(normalized.limit));
  }

  return nextParams.toString();
}

/**
 * Builds a fingerprint of non-pagination filter criteria so pagination transitions
 * can keep previous page data while filter changes render fresh skeletons.
 */
export function getDoctorFilterFingerprint(filters: DoctorFilters): string {
  const normalized = normalizeDoctorFilters(filters);
  return JSON.stringify({
    search: normalized.search ?? null,
    condition: normalized.condition ?? null,
    department: normalized.department ?? null,
    location: normalized.location ?? null,
    clinicId: normalized.clinicId ?? null,
    minFee: normalized.minFee ?? null,
    maxFee: normalized.maxFee ?? null,
    mode: normalized.mode ?? null,
    minRating: normalized.minRating ?? null,
    sort: normalized.sort,
  });
}

/**
 * Counts sidebar/search filters currently narrowing the catalog.
 */
export function countActiveDoctorFilters(filters: DoctorFilters): number {
  let count = 0;

  if (filters.search) count += 1;
  if (filters.condition) count += 1;
  if (filters.department) count += 1;
  if (filters.location) count += 1;
  if (filters.clinicId) count += 1;
  if (filters.minFee !== undefined || filters.maxFee !== undefined) count += 1;
  if (filters.mode) count += 1;
  if (filters.minRating !== undefined) count += 1;

  return count;
}

/**
 * Counts sidebar-specific filters (excluding main search query) for the filter badge.
 */
export function countSidebarDoctorFilters(filters: DoctorFilters): number {
  let count = 0;

  if (filters.department) count += 1;
  if (filters.location) count += 1;
  if (filters.clinicId) count += 1;
  if (filters.minFee !== undefined || filters.maxFee !== undefined) count += 1;
  if (filters.mode) count += 1;
  if (filters.minRating !== undefined) count += 1;

  return count;
}

export function formatFeeChipLabel(
  minFee: number | undefined,
  maxFee: number | undefined
): string {
  if (minFee !== undefined && maxFee !== undefined) {
    return `${formatCurrency(minFee)}–${formatCurrency(maxFee)}`;
  }
  if (minFee !== undefined) {
    return `From ${formatCurrency(minFee)}`;
  }
  if (maxFee !== undefined) {
    return `Up to ${formatCurrency(maxFee)}`;
  }
  return "";
}

/**
 * Produces removable chip descriptors for all currently active filters.
 */
export function buildActiveFilterChips(
  filters: DoctorFilters
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.search) {
    chips.push({
      key: "search",
      label: `Search: "${filters.search}"`,
      removeLabel: `Remove search filter ${filters.search}`,
    });
  }

  if (filters.condition) {
    chips.push({
      key: "condition",
      label: `Condition: ${filters.condition}`,
      removeLabel: `Remove condition filter ${filters.condition}`,
    });
  }

  if (filters.department) {
    chips.push({
      key: "department",
      label: filters.department,
      removeLabel: `Remove department filter ${filters.department}`,
    });
  }

  if (filters.location) {
    chips.push({
      key: "location",
      label: filters.location,
      removeLabel: `Remove location filter ${filters.location}`,
    });
  }

  if (filters.clinicId) {
    chips.push({
      key: "clinicId",
      label: "Selected Clinic",
      removeLabel: "Remove clinic filter",
    });
  }

  if (filters.minFee !== undefined || filters.maxFee !== undefined) {
    const feeLabel = formatFeeChipLabel(filters.minFee, filters.maxFee);
    chips.push({
      key: "fee",
      label: feeLabel,
      removeLabel: `Remove consultation fee filter ${feeLabel}`,
    });
  }

  if (filters.mode) {
    chips.push({
      key: "mode",
      label: filters.mode,
      removeLabel: `Remove consultation mode filter ${filters.mode}`,
    });
  }

  if (filters.minRating !== undefined) {
    const formatted = Number.isInteger(filters.minRating)
      ? `${filters.minRating}.0`
      : String(filters.minRating);
    chips.push({
      key: "minRating",
      label: `${formatted}★ & above`,
      removeLabel: `Remove rating filter ${formatted} stars and above`,
    });
  }

  return chips;
}

/**
 * Formats an accurate human-readable result range summary from pagination metadata.
 */
export function formatResultRangeSummary(params: {
  page: number;
  limit: number;
  total: number;
  visibleCount: number;
}): string {
  const { page, limit, total, visibleCount } = params;

  if (total <= 0 || visibleCount <= 0) {
    return "No specialists found";
  }

  if (total === 1) {
    return "1 specialist found";
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);
  const start = (safePage - 1) * safeLimit + 1;
  const end = Math.min(start + visibleCount - 1, total);

  if (start > total) {
    return `${total} specialists available`;
  }

  return `Showing ${start}–${end} of ${total} specialists`;
}
