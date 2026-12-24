"use client";

import { useQuery } from "@tanstack/react-query";

import { DEMO_HOMEPAGE_OVERVIEW } from "@/features/homepage/fixtures/demo-homepage";
import { homepageService } from "@/features/homepage/services/homepage.service";
import type {
  HomepageMetrics,
  HomepageOverviewData,
} from "@/features/homepage/types/homepage.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const HOMEPAGE_QUERY_KEYS = {
  overview: ["homepage", "overview"] as const,
};

export function createHomepageOverviewQueryOptions(isDemoPreview: boolean) {
  return {
    queryKey: HOMEPAGE_QUERY_KEYS.overview,
    queryFn: ({ signal }: { signal: AbortSignal }): Promise<HomepageOverviewData> => {
      if (isDemoPreview) {
        return Promise.resolve(DEMO_HOMEPAGE_OVERVIEW);
      }

      return homepageService.getOverview(signal);
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  };
}

export function useHomepageMetrics(enabled = true) {
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery({
    ...createHomepageOverviewQueryOptions(isDemoPreview),
    enabled,
    select: (data): HomepageMetrics | null => data.metrics,
  });

  return {
    ...query,
    metrics: query.data ?? null,
    isDemoPreview,
  };
}
