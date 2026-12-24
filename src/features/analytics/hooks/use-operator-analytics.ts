"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ANALYTICS_POLL_STALE_TIME_MS } from "@/constants/analytics";
import { getDemoOperatorAnalytics } from "@/features/analytics/fixtures/demo-analytics";
import { analyticsService } from "@/features/analytics/services/analytics.service";
import type {
  AnalyticsFilters,
  OperatorAnalyticsData,
} from "@/features/analytics/types/analytics.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_ANALYTICS_QUERY_KEYS = {
  root: ["operator-analytics"] as const,
  detail: (userId: string, filters: AnalyticsFilters) =>
    ["operator-analytics", userId, filters] as const,
};

export interface UseOperatorAnalyticsOptions {
  filters: AnalyticsFilters;
  enabled?: boolean;
}

export function useOperatorAnalytics({
  filters,
  enabled = true,
}: UseOperatorAnalyticsOptions) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator =
    enabled && isAuthenticated && role === "operator" && Boolean(userId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<OperatorAnalyticsData, ApiClientError>({
    queryKey: OPERATOR_ANALYTICS_QUERY_KEYS.detail(userId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoOperatorAnalytics(filters));
      }

      return analyticsService.getOperatorAnalytics(filters, signal);
    },
    enabled: isOperator,
    placeholderData: keepPreviousData,
    staleTime: ANALYTICS_POLL_STALE_TIME_MS,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      if (isUnauthenticatedError(error)) {
        return false;
      }
      if (isApiClientError(error) && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });

  return {
    ...query,
    analytics: query.data ?? null,
    lastUpdatedAt:
      query.dataUpdatedAt > 0
        ? new Date(query.dataUpdatedAt).toISOString()
        : null,
    isDemoPreview,
  };
}
