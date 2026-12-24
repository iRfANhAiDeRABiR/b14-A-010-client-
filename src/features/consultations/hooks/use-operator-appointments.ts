"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { OPERATOR_QUEUE_POLL_INTERVAL_MS } from "@/constants/consultations";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import {
  getDemoConsultationDetail,
  getDemoQueueSummary,
  queryDemoQueueAppointments,
} from "@/features/consultations/fixtures/demo-consultations";
import { consultationService } from "@/features/consultations/services/consultation.service";
import type {
  OperatorAppointmentsResponse,
  OperatorConsultationDetail,
  OperatorQueueFilters,
  OperatorQueueSummary,
} from "@/features/consultations/types/consultation.types";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const OPERATOR_QUEUE_QUERY_KEYS = {
  appointmentsRoot: ["operator-appointments"] as const,
  appointmentsList: (userId: string, filters: OperatorQueueFilters) =>
    ["operator-appointments", userId, filters] as const,
  summaryRoot: ["operator-queue-summary"] as const,
  summary: (userId: string, date: string) =>
    ["operator-queue-summary", userId, date] as const,
  detailRoot: ["operator-appointment"] as const,
  detail: (userId: string, appointmentId: string) =>
    ["operator-appointment", userId, appointmentId] as const,
};

function useIsTabVisible(active: boolean): boolean {
  const [isVisible, setIsVisible] = React.useState<boolean>(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );

  React.useEffect(() => {
    if (!active || typeof document === "undefined") {
      return;
    }

    const onVisibilityChange = () => {
      setIsVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active]);

  return isVisible;
}

export function useOperatorAppointments(
  filters: OperatorQueueFilters,
  options: { enabled?: boolean; enablePolling?: boolean } = {}
) {
  const { enabled = true, enablePolling = true } = options;
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator = isAuthenticated && role === "operator" && Boolean(userId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const todayDhaka = getDhakaTodayDateString();
  const isTodayOrNearQueue = filters.date === todayDhaka;
  const isTabVisible = useIsTabVisible(enablePolling && isTodayOrNearQueue);

  const query = useQuery<OperatorAppointmentsResponse, ApiClientError>({
    queryKey: OPERATOR_QUEUE_QUERY_KEYS.appointmentsList(
      userId || "anon",
      filters
    ),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoQueueAppointments(filters));
      }

      return consultationService.getQueueAppointments(filters, signal);
    },
    enabled: enabled && isOperator,
    placeholderData: keepPreviousData,
    staleTime: 8 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (
        !enablePolling ||
        !enabled ||
        !isOperator ||
        !isTabVisible ||
        !isTodayOrNearQueue ||
        currentQuery.state.error
      ) {
        return false;
      }
      return OPERATOR_QUEUE_POLL_INTERVAL_MS;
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
    appointments: query.data?.data ?? [],
    meta: query.data?.meta,
    inlineSummary: query.data?.summary,
    isDemoPreview,
  };
}

export function useOperatorQueueSummary(
  date: string,
  options: { enabled?: boolean; enablePolling?: boolean } = {}
) {
  const { enabled = true, enablePolling = true } = options;
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isOperator = isAuthenticated && role === "operator" && Boolean(userId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const isToday = date === getDhakaTodayDateString();
  const isTabVisible = useIsTabVisible(enablePolling && isToday);

  const query = useQuery<OperatorQueueSummary, ApiClientError>({
    queryKey: OPERATOR_QUEUE_QUERY_KEYS.summary(userId || "anon", date),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoQueueSummary(date));
      }

      return consultationService.getQueueSummary(date, signal);
    },
    enabled: enabled && isOperator && Boolean(date),
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (
        !enablePolling ||
        !enabled ||
        !isOperator ||
        !isTabVisible ||
        !isToday ||
        currentQuery.state.error
      ) {
        return false;
      }
      return OPERATOR_QUEUE_POLL_INTERVAL_MS;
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
    summary: query.data ?? null,
    isDemoPreview,
  };
}

export function useOperatorAppointmentDetails(
  appointmentId: string | undefined,
  options: { enabled?: boolean; enablePolling?: boolean } = {}
) {
  const { enabled = true, enablePolling = true } = options;
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = appointmentId?.trim() ?? "";
  const isOperator =
    isAuthenticated &&
    role === "operator" &&
    Boolean(userId) &&
    Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const isTabVisible = useIsTabVisible(enablePolling);

  const query = useQuery<OperatorConsultationDetail, ApiClientError>({
    queryKey: OPERATOR_QUEUE_QUERY_KEYS.detail(userId || "anon", cleanId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoConsultationDetail(cleanId));
      }

      return consultationService.getConsultationDetails(cleanId, signal);
    },
    enabled: enabled && isOperator,
    staleTime: 8 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: (currentQuery) => {
      if (
        !enablePolling ||
        !enabled ||
        !isOperator ||
        !isTabVisible ||
        currentQuery.state.error
      ) {
        return false;
      }
      const data = currentQuery.state.data;
      if (!data) {
        return false;
      }
      // Poll only non-terminal consultations so active/waiting visits stay fresh
      // without polling historical records unnecessarily.
      const isTerminal =
        data.appointmentStatus === "Cancelled" ||
        data.appointmentStatus === "Completed" ||
        data.consultationProgress === "Completed";

      return isTerminal ? false : OPERATOR_QUEUE_POLL_INTERVAL_MS;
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
    consultation: query.data ?? null,
    isDemoPreview,
  };
}
