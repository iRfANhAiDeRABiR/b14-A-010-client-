"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { OPERATOR_SCHEDULE_POLL_INTERVAL_MS } from "@/constants/schedule";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import {
  getDemoOperatorSlotById,
  queryDemoOperatorSlots,
} from "@/features/schedule/fixtures/demo-schedule";
import {
  slotService,
  type SlotListQueryParams,
} from "@/features/schedule/services/slot.service";
import type {
  ConsultationSlot,
  SlotListResponse,
} from "@/features/schedule/types/slot.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_SCHEDULE_QUERY_KEYS = {
  slotsRoot: ["operator-slots"] as const,
  slotsList: (userId: string, params: SlotListQueryParams) =>
    ["operator-slots", userId, params] as const,
  slotRoot: ["operator-slot"] as const,
  slotDetail: (userId: string, slotId: string) =>
    ["operator-slot", userId, slotId] as const,
  summaryRoot: ["operator-schedule-summary"] as const,
  summary: (userId: string, rangeKey: string) =>
    ["operator-schedule-summary", userId, rangeKey] as const,
};

export interface UseOperatorSlotsOptions {
  params: SlotListQueryParams;
  enabled?: boolean;
  enablePolling?: boolean;
}

export function useOperatorSlots({
  params,
  enabled = true,
  enablePolling = true,
}: UseOperatorSlotsOptions) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator = isAuthenticated && role === "operator" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const [isTabVisible, setIsTabVisible] = React.useState<boolean>(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );

  React.useEffect(() => {
    if (!enablePolling || typeof document === "undefined") {
      return;
    }
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enablePolling]);

  const query = useQuery<SlotListResponse, ApiClientError>({
    queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsList(userId || "anon", params),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoOperatorSlots(params));
      }

      return slotService.getSlots(params, signal);
    },
    enabled: enabled && isOperator,
    placeholderData: keepPreviousData,
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (!enablePolling || !enabled || !isTabVisible || currentQuery.state.error) {
        return false;
      }
      return OPERATOR_SCHEDULE_POLL_INTERVAL_MS;
    },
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
    slots: query.data?.data ?? [],
    meta: query.data?.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
    isDemoPreview,
  };
}

export function useOperatorSlotDetails(
  slotId: string | undefined,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = slotId?.trim() ?? "";
  const isOperator =
    enabled &&
    isAuthenticated &&
    role === "operator" &&
    Boolean(userId) &&
    Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<ConsultationSlot, ApiClientError>({
    queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotDetail(userId || "anon", cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoOperatorSlotById(cleanId));
      }

      return slotService.getSlotById(cleanId, signal);
    },
    enabled: isOperator,
    staleTime: 15 * 1000,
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
    slot: query.data ?? null,
  };
}
