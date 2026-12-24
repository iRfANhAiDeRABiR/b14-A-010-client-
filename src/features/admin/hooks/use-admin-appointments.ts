"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  getDemoAdminAppointmentDetails,
  queryDemoAdminAppointments,
} from "@/features/admin/fixtures/demo-admin-operations";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminAppointmentsService } from "@/features/admin/services/adminAppointments.service";
import type {
  AdminAppointmentDetails,
  AdminAppointmentFilters,
  AdminAppointmentsResponse,
} from "@/features/admin/types/admin-operations.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminAppointments(
  filters: AdminAppointmentFilters,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminAppointmentsResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.appointments(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminAppointments(filters));
      }
      return adminAppointmentsService.getAppointments(filters, signal);
    },
    enabled: isAdmin,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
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
    summary: query.data?.summary,
    isDemoPreview,
  };
}

export function useAdminAppointmentDetails(
  appointmentId: string,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled &&
    isAuthenticated &&
    role === "admin" &&
    adminId.length > 0 &&
    Boolean(appointmentId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminAppointmentDetails, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.appointmentDetail(
      adminId || "anon",
      appointmentId
    ),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminAppointmentDetails(appointmentId));
      }
      return adminAppointmentsService.getAppointmentDetails(
        appointmentId,
        signal
      );
    },
    enabled: isAdmin,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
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
    appointment: query.data ?? null,
    isDemoPreview,
  };
}
