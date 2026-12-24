import type {
  AppointmentListGroup,
  AppointmentSortOption,
  PatientAppointmentFilters,
} from "@/features/appointments/types/appointment.types";
import { isValidDateString } from "@/features/appointments/utils/availability.utils";
import type {
  AppointmentStatus,
  ConsultationMode,
  PaymentStatus,
} from "@/types";

export const DEFAULT_APPOINTMENT_PAGE = 1;
export const DEFAULT_APPOINTMENT_LIMIT = 10;

const VALID_GROUPS: readonly AppointmentListGroup[] = [
  "all",
  "upcoming",
  "pending_payment",
  "completed",
  "cancelled",
];

const VALID_STATUSES: readonly AppointmentStatus[] = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const VALID_PAYMENT_STATUSES: readonly PaymentStatus[] = ["Paid", "Unpaid"];
const VALID_MODES: readonly ConsultationMode[] = ["Online", "In-Person"];
const VALID_SORTS: readonly AppointmentSortOption[] = [
  "upcoming",
  "recent",
  "oldest",
];

export const MANAGED_APPOINTMENT_QUERY_KEYS = [
  "group",
  "search",
  "status",
  "paymentStatus",
  "mode",
  "dateFrom",
  "dateTo",
  "sort",
  "page",
  "limit",
] as const;

function matchCaseInsensitive<T extends string>(
  raw: string | null | undefined,
  allowed: readonly T[]
): T | undefined {
  if (!raw) {
    return undefined;
  }
  const lowered = raw.trim().toLowerCase();
  return allowed.find((item) => item.toLowerCase() === lowered);
}

export function parseAppointmentFiltersFromSearchParams(
  searchParams: Pick<URLSearchParams, "get">
): PatientAppointmentFilters {
  const group =
    matchCaseInsensitive(searchParams.get("group"), VALID_GROUPS) ?? "all";
  const status = matchCaseInsensitive(
    searchParams.get("status"),
    VALID_STATUSES
  );
  const paymentStatus = matchCaseInsensitive(
    searchParams.get("paymentStatus"),
    VALID_PAYMENT_STATUSES
  );
  const mode = matchCaseInsensitive(searchParams.get("mode"), VALID_MODES);
  const sort =
    matchCaseInsensitive(searchParams.get("sort"), VALID_SORTS) ?? "upcoming";

  const rawSearch = searchParams.get("search")?.trim().slice(0, 80) || undefined;
  const rawDateFrom = searchParams.get("dateFrom")?.trim();
  const rawDateTo = searchParams.get("dateTo")?.trim();

  const dateFrom =
    rawDateFrom && isValidDateString(rawDateFrom) ? rawDateFrom : undefined;
  const dateTo =
    rawDateTo && isValidDateString(rawDateTo) ? rawDateTo : undefined;

  const rawPage = searchParams.get("page")?.trim() ?? "";
  const parsedPage = /^\d+$/.test(rawPage) ? Number.parseInt(rawPage, 10) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 1
      ? parsedPage
      : DEFAULT_APPOINTMENT_PAGE;

  const rawLimit = searchParams.get("limit")?.trim() ?? "";
  const parsedLimit = /^\d+$/.test(rawLimit)
    ? Number.parseInt(rawLimit, 10)
    : DEFAULT_APPOINTMENT_LIMIT;
  const limit =
    Number.isSafeInteger(parsedLimit) && parsedLimit >= 5 && parsedLimit <= 50
      ? parsedLimit
      : DEFAULT_APPOINTMENT_LIMIT;

  return {
    group,
    ...(rawSearch ? { search: rawSearch } : {}),
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(mode ? { mode } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
    sort,
    page,
    limit,
  };
}

export function serializeAppointmentFiltersToQueryString(
  filters: PatientAppointmentFilters
): string {
  const params = new URLSearchParams();

  if (filters.group !== "all") {
    params.set("group", filters.group);
  }
  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.paymentStatus) {
    params.set("paymentStatus", filters.paymentStatus);
  }
  if (filters.mode) {
    params.set("mode", filters.mode);
  }
  if (filters.dateFrom) {
    params.set("dateFrom", filters.dateFrom);
  }
  if (filters.dateTo) {
    params.set("dateTo", filters.dateTo);
  }
  if (filters.sort !== "upcoming") {
    params.set("sort", filters.sort);
  }
  if (filters.page > DEFAULT_APPOINTMENT_PAGE) {
    params.set("page", String(filters.page));
  }
  if (filters.limit !== DEFAULT_APPOINTMENT_LIMIT) {
    params.set("limit", String(filters.limit));
  }

  return params.toString();
}

export function hasActiveAppointmentFilters(
  filters: PatientAppointmentFilters
): boolean {
  return Boolean(
    filters.group !== "all" ||
      filters.search?.trim() ||
      filters.status ||
      filters.paymentStatus ||
      filters.mode ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.sort !== "upcoming"
  );
}

/**
 * Validates an online consultation meeting link returned by `GET /api/appointments/:id/meeting`.
 * Requires valid HTTPS without embedded credentials.
 */
export function isSafeMeetingUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== "string") {
    return false;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}
