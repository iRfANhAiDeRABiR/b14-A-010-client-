"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { getDemoScheduleStats } from "@/features/schedule/fixtures/demo-schedule";
import { OPERATOR_SCHEDULE_QUERY_KEYS } from "@/features/schedule/hooks/use-operator-slots";
import { slotService } from "@/features/schedule/services/slot.service";
import type { ScheduleSummary } from "@/features/schedule/types/slot.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UseOperatorScheduleStatsOptions {
  dateFrom?: string;
  dateTo?: string;
  enabled?: boolean;
}

export function useOperatorScheduleStats({
  dateFrom,
  dateTo,
  enabled = true,
}: UseOperatorScheduleStatsOptions = {}) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator =
    enabled && isAuthenticated && role === "operator" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const rangeKey = `${dateFrom ?? "all"}:${dateTo ?? "all"}`;

  const query = useQuery<ScheduleSummary, ApiClientError>({
    queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.summary(userId || "anon", rangeKey),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoScheduleStats({ dateFrom, dateTo }));
      }

      return slotService.getScheduleSummary({ dateFrom, dateTo }, signal);
    },
    enabled: isOperator,
    staleTime: 20 * 1000,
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
    summary: query.data ?? null,
    isDemoPreview,
  };
}
