import { COMMON_MEDICAL_CONDITIONS } from "@/constants/doctor-filters";
import { DEMO_DEPARTMENTS } from "@/features/departments/fixtures/demo-departments";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { normalizeDoctorFilters } from "@/features/doctors/utils/doctor-query.utils";
import type {
  DoctorFilters,
  DoctorSearchResponse,
  DoctorSortOption,
  DoctorSuggestionsData,
  PublicDoctor,
} from "@/features/doctors/types/doctor.types";

/**
 * Isolated development-only preview service simulating the future Express + MongoDB
 * compound query, stable sorting, and .skip()/.limit() pagination contract.
 *
 * Strictly invoked only when isDevelopmentDemoModeEnabled() is true or in isolated unit tests.
 * Never used in production builds or as a fallback when a live backend request fails.
 */

function normalizeMatchText(value: string): string {
  return value.trim().toLowerCase();
}

function matchesKeyword(doctor: PublicDoctor, keyword: string): boolean {
  const needle = normalizeMatchText(keyword);
  if (!needle) {
    return true;
  }

  const haystacks = [
    doctor.fullName,
    doctor.professionalTitle ?? "",
    doctor.department.name,
    doctor.department.slug,
    doctor.clinic.name,
    doctor.clinic.city,
    ...doctor.qualifications,
    ...(doctor.conditions ?? []),
  ];

  return haystacks.some((field) =>
    field.toLowerCase().includes(needle)
  );
}

function matchesDepartment(doctor: PublicDoctor, departmentQuery: string): boolean {
  const needle = normalizeMatchText(departmentQuery);
  const slugNeedle = needle.replace(/\s+/g, "-");

  return (
    doctor.department.name.toLowerCase() === needle ||
    doctor.department.slug.toLowerCase() === slugNeedle ||
    doctor.department.id.toLowerCase() === needle
  );
}

function matchesLocation(doctor: PublicDoctor, locationQuery: string): boolean {
  const needle = normalizeMatchText(locationQuery);
  return (
    doctor.clinic.city.toLowerCase().includes(needle) ||
    doctor.clinic.name.toLowerCase().includes(needle) ||
    (doctor.clinic.address?.toLowerCase().includes(needle) ?? false)
  );
}

function compareDoctors(
  a: PublicDoctor,
  b: PublicDoctor,
  sort: DoctorSortOption
): number {
  let primary = 0;

  switch (sort) {
    case "fee_asc": {
      const feeA = a.consultationFee ?? Number.MAX_SAFE_INTEGER;
      const feeB = b.consultationFee ?? Number.MAX_SAFE_INTEGER;
      primary = feeA - feeB;
      break;
    }
    case "fee_desc": {
      const feeA = a.consultationFee ?? -1;
      const feeB = b.consultationFee ?? -1;
      primary = feeB - feeA;
      break;
    }
    case "experience_desc": {
      primary = b.experience - a.experience;
      break;
    }
    case "reviews_desc": {
      primary = b.totalReviews - a.totalReviews;
      if (primary === 0) {
        primary = (b.averageRating ?? -1) - (a.averageRating ?? -1);
      }
      break;
    }
    case "rating":
    default: {
      const ratingA = a.averageRating ?? -1;
      const ratingB = b.averageRating ?? -1;
      primary = ratingB - ratingA;
      if (primary === 0) {
        primary = b.totalReviews - a.totalReviews;
      }
      break;
    }
  }

  // Deterministic secondary identifier tie-breaker matching backend stable sort contract
  if (primary !== 0) {
    return primary;
  }

  return a.id.localeCompare(b.id);
}

export function queryDemoDoctorsCatalog(
  rawFilters: DoctorFilters & { excludeId?: string },
  dataset: readonly PublicDoctor[] = DEMO_CATALOG_DOCTORS
): DoctorSearchResponse {
  const filters = normalizeDoctorFilters(rawFilters);
  const excludeId = rawFilters.excludeId?.trim();

  // 1. Apply compound filter criteria before counting and pagination
  const filtered = dataset.filter((doctor) => {
    if (excludeId && doctor.id === excludeId) {
      return false;
    }

    if (filters.clinicId && doctor.clinic.id !== filters.clinicId) {
      return false;
    }

    if (filters.search && !matchesKeyword(doctor, filters.search)) {
      return false;
    }

    if (filters.condition && !matchesKeyword(doctor, filters.condition)) {
      return false;
    }

    if (filters.department && !matchesDepartment(doctor, filters.department)) {
      return false;
    }

    if (filters.location && !matchesLocation(doctor, filters.location)) {
      return false;
    }

    if (filters.minFee !== undefined) {
      if (
        doctor.consultationFee === null ||
        doctor.consultationFee < filters.minFee
      ) {
        return false;
      }
    }

    if (filters.maxFee !== undefined) {
      if (
        doctor.consultationFee === null ||
        doctor.consultationFee > filters.maxFee
      ) {
        return false;
      }
    }

    if (filters.mode && !doctor.consultationModes.includes(filters.mode)) {
      return false;
    }

    if (filters.minRating !== undefined) {
      if (
        doctor.averageRating === null ||
        doctor.totalReviews <= 0 ||
        doctor.averageRating < filters.minRating
      ) {
        return false;
      }
    }

    return true;
  });

  // 2. Apply stable sorting before pagination
  const sorted = [...filtered].sort((a, b) =>
    compareDoctors(a, b, filters.sort)
  );

  // 3. Calculate total & simulate MongoDB .skip() and .limit()
  const total = sorted.length;
  const totalPages = total > 0 ? Math.ceil(total / filters.limit) : 0;
  const skip = (filters.page - 1) * filters.limit;
  const pageData = sorted.slice(skip, skip + filters.limit);

  return {
    success: true,
    message: "Doctors retrieved successfully",
    data: pageData,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
      hasNextPage: totalPages > 0 && filters.page < totalPages,
      hasPrevPage: filters.page > 1 && totalPages > 0,
    },
  };
}

export function getDemoDoctorSuggestions(
  search: string,
  limit = 6,
  dataset: readonly PublicDoctor[] = DEMO_CATALOG_DOCTORS
): DoctorSuggestionsData {
  const needle = normalizeMatchText(search);
  if (needle.length < 2) {
    return { departments: [], doctors: [], conditions: [] };
  }

  const maxPerGroup = Math.max(2, Math.ceil(limit / 2));

  const departments = DEMO_DEPARTMENTS.filter(
    (dept) =>
      dept.name.toLowerCase().includes(needle) ||
      dept.slug.toLowerCase().includes(needle)
  )
    .slice(0, maxPerGroup)
    .map((dept) => ({
      name: dept.name,
      slug: dept.slug,
    }));

  const doctors = dataset
    .filter(
      (doc) =>
        doc.fullName.toLowerCase().includes(needle) ||
        (doc.professionalTitle?.toLowerCase().includes(needle) ?? false) ||
        doc.department.name.toLowerCase().includes(needle)
    )
    .slice(0, maxPerGroup)
    .map((doc) => ({
      id: doc.id,
      fullName: doc.fullName,
      departmentName: doc.department.name,
      city: doc.clinic.city,
    }));

  const conditions = COMMON_MEDICAL_CONDITIONS.filter(
    (item) =>
      item.label.toLowerCase().includes(needle) ||
      item.department.toLowerCase().includes(needle)
  )
    .slice(0, maxPerGroup)
    .map((item) => ({
      label: item.label,
      department: item.department,
    }));

  return {
    departments,
    doctors,
    conditions,
  };
}

export function getDemoDoctorLocations(
  dataset: readonly PublicDoctor[] = DEMO_CATALOG_DOCTORS
): string[] {
  const uniqueCities = new Set<string>();
  for (const doctor of dataset) {
    if (doctor.clinic.city.trim()) {
      uniqueCities.add(doctor.clinic.city.trim());
    }
  }
  return Array.from(uniqueCities).sort((a, b) => a.localeCompare(b));
}
