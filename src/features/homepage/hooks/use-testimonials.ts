"use client";

import { useQuery } from "@tanstack/react-query";

import { createHomepageOverviewQueryOptions } from "@/features/homepage/hooks/use-homepage-metrics";
import type { PublicTestimonial } from "@/features/homepage/types/homepage.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useTestimonials(enabled = true) {
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery({
    ...createHomepageOverviewQueryOptions(isDemoPreview),
    enabled,
    select: (data): PublicTestimonial[] => data.testimonials,
  });

  return {
    ...query,
    testimonials: query.data ?? [],
    isDemoPreview,
  };
}
