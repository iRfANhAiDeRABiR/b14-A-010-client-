import { api } from "@/lib/api";
import type {
  HomepageMetrics,
  HomepageOverviewData,
  HomepageOverviewResponse,
  PublicTestimonial,
} from "@/features/homepage/types/homepage.types";

const HOMEPAGE_ENDPOINT = "/home";

function toNonNegativeNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : 0;
}

function toNullableNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeMetrics(raw: unknown): HomepageMetrics | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const ratingCount = toNonNegativeNumber(candidate.ratingCount);
  const rawSatisfaction = toNullableNumber(candidate.satisfactionPercentage);
  const rawAverage = toNullableNumber(candidate.averageRating);

  // Never display fabricated 100% satisfaction or rating when zero reviews exist
  const satisfactionPercentage =
    ratingCount > 0 && rawSatisfaction !== null
      ? Math.min(100, Math.max(0, rawSatisfaction))
      : null;

  const averageRating =
    ratingCount > 0 && rawAverage !== null
      ? Math.min(5, Math.max(0, rawAverage))
      : null;

  return {
    completedConsultations: toNonNegativeNumber(
      candidate.completedConsultations
    ),
    verifiedDoctors: toNonNegativeNumber(candidate.verifiedDoctors),
    activeDepartments: toNonNegativeNumber(candidate.activeDepartments),
    satisfactionPercentage,
    averageRating,
    ratingCount,
  };
}

function normalizeTestimonials(raw: unknown): PublicTestimonial[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const normalized: PublicTestimonial[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const record = item as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id.trim() : "";
    const displayName =
      typeof record.displayName === "string" ? record.displayName.trim() : "";
    const comment =
      typeof record.comment === "string" ? record.comment.trim() : "";

    if (!id || !displayName || !comment) {
      continue;
    }

    const rawRating =
      typeof record.rating === "number" && Number.isFinite(record.rating)
        ? Math.min(5, Math.max(1, Math.round(record.rating)))
        : 5;

    // Project strictly public fields — never forward private patient identifiers
    normalized.push({
      id,
      displayName,
      avatar:
        typeof record.avatar === "string" && record.avatar.trim().length > 0
          ? record.avatar.trim()
          : null,
      rating: rawRating,
      comment,
      department:
        typeof record.department === "string" &&
        record.department.trim().length > 0
          ? record.department.trim()
          : null,
      verifiedConsultation: record.verifiedConsultation === true,
      createdAt:
        typeof record.createdAt === "string" ? record.createdAt : null,
    });
  }

  return normalized;
}

export const homepageService = {
  async getOverview(signal?: AbortSignal): Promise<HomepageOverviewData> {
    const response = await api.get<HomepageOverviewResponse>(
      HOMEPAGE_ENDPOINT,
      { signal }
    );

    const payload = response?.data;

    return {
      metrics: normalizeMetrics(payload?.metrics),
      testimonials: normalizeTestimonials(payload?.testimonials),
      featuredDoctors: Array.isArray(payload?.featuredDoctors)
        ? payload.featuredDoctors
        : undefined,
      departments: Array.isArray(payload?.departments)
        ? payload.departments
        : undefined,
    };
  },
};
