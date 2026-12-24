"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ANALYTICS_POLL_STALE_TIME_MS } from "@/constants/analytics";
import { getDemoAdminAnalytics } from "@/features/admin/fixtures/demo-admin-operations";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminAnalyticsService } from "@/features/admin/services/adminAnalytics.service";
import type {
  AdminAnalyticsData,
  AdminAnalyticsFilters,
} from "@/features/admin/types/admin-operations.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminAnalytics(
  filters: AdminAnalyticsFilters,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminAnalyticsData, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.analytics(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminAnalytics(filters));
      }
      return adminAnalyticsService.getAnalytics(filters, signal);
    },
    enabled: isAdmin,
    placeholderData: keepPreviousData,
    staleTime: ANALYTICS_POLL_STALE_TIME_MS,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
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
      query.data?.lastUpdatedAt ??
      (query.dataUpdatedAt > 0
        ? new Date(query.dataUpdatedAt).toISOString()
        : null),
    isDemoPreview,
  };
}
