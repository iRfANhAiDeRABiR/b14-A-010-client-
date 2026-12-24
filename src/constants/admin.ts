import type {
  DepartmentAccentKey,
  DepartmentIconKey,
} from "@/features/departments/types/department.types";

export const DEFAULT_ADMIN_PAGE = 1;
export const DEFAULT_ADMIN_LIMIT = 10;
export const ADMIN_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export const ADMIN_SEARCH_DEBOUNCE_MS = 400;

export const ADMIN_USER_SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
] as const;

export const ADMIN_DOCTOR_SORT_OPTIONS = [
  { value: "newest", label: "Newest Submitted" },
  { value: "oldest", label: "Oldest Submitted" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "experience_desc", label: "Highest Experience" },
] as const;

export const ADMIN_DEPARTMENT_SORT_OPTIONS = [
  { value: "name_asc", label: "Name A–Z" },
  { value: "newest", label: "Newest First" },
] as const;

export const SUSPENSION_REASON_OPTIONS = [
  "Violation of platform policies",
  "Fraudulent activity",
  "Invalid professional information",
  "Inappropriate behavior",
  "Security concerns",
  "Other",
] as const;

export const DOCTOR_REJECTION_REASON_OPTIONS = [
  "Missing required documents",
  "Invalid registration information",
  "Incomplete professional profile",
  "Unclear supporting documents",
  "Inconsistent application information",
  "Other",
] as const;

export const ADMIN_DEPARTMENT_ICON_OPTIONS: readonly {
  key: DepartmentIconKey;
  label: string;
}[] = [
  { key: "heart-pulse", label: "Cardiology" },
  { key: "brain", label: "Neurology" },
  { key: "baby", label: "Pediatrics" },
  { key: "sparkles", label: "Dermatology" },
  { key: "bone", label: "Orthopedics" },
  { key: "stethoscope", label: "General Medicine" },
  { key: "activity", label: "Diagnostics" },
  { key: "eye", label: "Ophthalmology" },
  { key: "shield-plus", label: "Preventive Care" },
] as const;

const PASCAL_TO_ICON_KEY: Record<string, DepartmentIconKey> = {
  HeartPulse: "heart-pulse",
  Brain: "brain",
  Baby: "baby",
  Sparkles: "sparkles",
  Bone: "bone",
  Stethoscope: "stethoscope",
  Activity: "activity",
  Eye: "eye",
  ShieldPlus: "shield-plus",
};

const VALID_ICON_KEYS = new Set<DepartmentIconKey>(
  ADMIN_DEPARTMENT_ICON_OPTIONS.map((item) => item.key)
);

/**
 * Safely resolves an untrusted API icon value against our strict DepartmentIconKey allowlist.
 * Never executes dynamic component identifiers.
 */
export function resolveSafeDepartmentIconKey(
  rawIcon: string | null | undefined
): DepartmentIconKey {
  if (!rawIcon) {
    return "stethoscope";
  }

  const trimmed = rawIcon.trim();
  if (VALID_ICON_KEYS.has(trimmed as DepartmentIconKey)) {
    return trimmed as DepartmentIconKey;
  }

  return PASCAL_TO_ICON_KEY[trimmed] ?? "stethoscope";
}

const ICON_TO_ACCENT_KEY: Record<DepartmentIconKey, DepartmentAccentKey> = {
  "heart-pulse": "rose",
  brain: "violet",
  baby: "sky",
  sparkles: "amber",
  bone: "indigo",
  stethoscope: "teal",
  activity: "teal",
  eye: "sky",
  "shield-plus": "teal",
};

export function resolveDepartmentAccentKey(
  iconKey: DepartmentIconKey
): DepartmentAccentKey {
  return ICON_TO_ACCENT_KEY[iconKey] ?? "teal";
}

export const ADMIN_ANALYTICS_PERIOD_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 Days" },
  { value: "last30days", label: "Last 30 Days" },
  { value: "last3months", label: "Last 3 Months" },
  { value: "last6months", label: "Last 6 Months" },
  { value: "last12months", label: "Last 12 Months" },
  { value: "thisYear", label: "This Year" },
  { value: "allTime", label: "All Time" },
  { value: "custom", label: "Custom Range" },
] as const;

export const DEFAULT_ADMIN_ANALYTICS_PERIOD = "last6months" as const;

export const ADMIN_BOOKING_SORT_OPTIONS = [
  { value: "newest", label: "Newest Booking" },
  { value: "oldest", label: "Oldest Booking" },
  { value: "date_asc", label: "Appointment Date Ascending" },
  { value: "date_desc", label: "Appointment Date Descending" },
  { value: "fee_desc", label: "Highest Fee" },
  { value: "fee_asc", label: "Lowest Fee" },
] as const;

export const ADMIN_BOOKING_DATE_PRESETS = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
  { value: "previous", label: "Previous Appointments" },
  { value: "custom", label: "Custom Date Range" },
] as const;

export const ADMIN_TRANSACTION_SORT_OPTIONS = [
  { value: "newest", label: "Latest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "amount_desc", label: "Highest Amount" },
  { value: "amount_asc", label: "Lowest Amount" },
] as const;

export const ADMIN_TRANSACTION_DATE_PRESETS = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 Days" },
  { value: "last30days", label: "Last 30 Days" },
  { value: "thisMonth", label: "This Month" },
  { value: "thisYear", label: "This Year" },
  { value: "custom", label: "Custom Range" },
] as const;

export const ADMIN_TICKET_SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "updated_desc", label: "Recently Updated" },
] as const;

export const ADMIN_TICKET_DATE_PRESETS = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 Days" },
  { value: "last30days", label: "Last 30 Days" },
  { value: "custom", label: "Custom Date Range" },
] as const;
