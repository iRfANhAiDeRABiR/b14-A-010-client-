import {
  CLINIC_CATEGORIES,
  type ClinicCategory,
  type ClinicFilters,
} from "@/features/clinics/types/clinic.types";

export const DEFAULT_CLINIC_PAGE = 1;
export const DEFAULT_CLINIC_LIMIT = 9;

export const MANAGED_CLINIC_QUERY_KEYS = [
  "search",
  "location",
  "department",
  "category",
  "page",
  "limit",
] as const;

export function normalizeClinicCategory(
  raw: string | null | undefined
): ClinicCategory | undefined {
  if (!raw) {
    return undefined;
  }

  const lowered = raw.trim().toLowerCase();
  return CLINIC_CATEGORIES.find((item) => item.toLowerCase() === lowered);
}

export function parseClinicFiltersFromSearchParams(
  searchParams: Pick<URLSearchParams, "get">
): ClinicFilters {
  const search = searchParams.get("search")?.trim().slice(0, 100) || undefined;
  const location = searchParams.get("location")?.trim().slice(0, 80) || undefined;
  const department =
    searchParams.get("department")?.trim().slice(0, 80) || undefined;
  const category = normalizeClinicCategory(searchParams.get("category"));

  const rawPage = searchParams.get("page")?.trim() ?? "";
  const pageNum = /^\d+$/.test(rawPage) ? Number.parseInt(rawPage, 10) : 1;
  const page = Number.isSafeInteger(pageNum) && pageNum >= 1 ? pageNum : 1;

  return {
    ...(search ? { search } : {}),
    ...(location ? { location } : {}),
    ...(department ? { department } : {}),
    ...(category ? { category } : {}),
    page,
    limit: DEFAULT_CLINIC_LIMIT,
  };
}

export function serializeClinicFiltersToQueryString(
  filters: ClinicFilters,
  existingSearchParams?: Pick<URLSearchParams, "toString">
): string {
  const nextParams = new URLSearchParams(
    existingSearchParams ? existingSearchParams.toString() : ""
  );

  for (const key of MANAGED_CLINIC_QUERY_KEYS) {
    nextParams.delete(key);
  }

  if (filters.search?.trim()) {
    nextParams.set("search", filters.search.trim());
  }
  if (filters.location?.trim()) {
    nextParams.set("location", filters.location.trim());
  }
  if (filters.department?.trim()) {
    nextParams.set("department", filters.department.trim());
  }
  if (filters.category) {
    nextParams.set("category", filters.category);
  }
  if (filters.page > DEFAULT_CLINIC_PAGE) {
    nextParams.set("page", String(filters.page));
  }

  return nextParams.toString();
}

/**
 * Builds a validated HTTPS Google Maps directions link using either bounded numeric
 * coordinates or an encoded public clinic address. Never returns untrusted URLs.
 */
export function buildSafeDirectionsUrl(clinic: {
  name?: string;
  address?: string;
  city?: string;
  coordinates?: { lat: number; lng: number };
}): string | null {
  const coords = clinic.coordinates;
  if (
    coords &&
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coords.lat},${coords.lng}`)}`;
  }

  const addressParts = [clinic.name, clinic.address, clinic.city]
    .map((part) => part?.trim())
    .filter(Boolean);

  if (addressParts.length === 0) {
    return null;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressParts.join(", "))}`;
}
