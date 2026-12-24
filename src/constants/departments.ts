import type {
  DepartmentAccentKey,
  DepartmentIconKey,
  MedicalDepartment,
} from "@/features/departments/types/department.types";

export interface DepartmentVisualMeta {
  iconKey: DepartmentIconKey;
  accentKey: DepartmentAccentKey;
}

export const CORE_DEPARTMENT_NAMES = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
] as const;

export const POPULAR_SPECIALTY_NAMES = [
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "General Medicine",
] as const;

export const BANGLADESH_SEARCH_CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const;

const SLUG_VISUAL_MAP: Record<string, DepartmentVisualMeta> = {
  cardiology: { iconKey: "heart-pulse", accentKey: "rose" },
  neurology: { iconKey: "brain", accentKey: "violet" },
  pediatrics: { iconKey: "baby", accentKey: "sky" },
  dermatology: { iconKey: "sparkles", accentKey: "amber" },
  orthopedics: { iconKey: "bone", accentKey: "indigo" },
  "general-medicine": { iconKey: "stethoscope", accentKey: "teal" },
};

const VALID_ICON_KEYS = new Set<DepartmentIconKey>([
  "heart-pulse",
  "brain",
  "baby",
  "sparkles",
  "bone",
  "stethoscope",
  "activity",
  "eye",
  "shield-plus",
]);

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

export function resolveDepartmentVisual(
  department: Pick<MedicalDepartment, "slug" | "name" | "icon">
): DepartmentVisualMeta {
  const slugKey = normalizeKey(department.slug || department.name);
  const preset = SLUG_VISUAL_MAP[slugKey];

  const normalizedIcon = department.icon
    ? normalizeKey(department.icon)
    : undefined;

  const safeIconKey: DepartmentIconKey =
    normalizedIcon && VALID_ICON_KEYS.has(normalizedIcon as DepartmentIconKey)
      ? (normalizedIcon as DepartmentIconKey)
      : (preset?.iconKey ?? "stethoscope");

  return {
    iconKey: safeIconKey,
    accentKey: preset?.accentKey ?? "teal",
  };
}
