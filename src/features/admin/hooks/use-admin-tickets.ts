"use client";

import * as React from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getDemoAdminTicketDetails,
  queryDemoAdminTickets,
  updateDemoAdminTicketStatus,
} from "@/features/admin/fixtures/demo-admin-operations";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminTicketsService } from "@/features/admin/services/adminTickets.service";
import type {
  AdminSupportTicketDetails,
  AdminSupportTicketFilters,
  AdminSupportTicketsResponse,
  AdminSupportTicketSummary,
  UpdateTicketStatusPayload,
} from "@/features/admin/types/admin-operations.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminTickets(
  filters: AdminSupportTicketFilters,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminSupportTicketsResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.tickets(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminTickets(filters));
      }
      return adminTicketsService.getTickets(filters, signal);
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
    tickets: query.data?.data ?? [],
    meta: query.data?.meta,
    summary: query.data?.summary,
    isDemoPreview,
  };
}

export function useAdminTicketSummary(enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminSupportTicketSummary, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.ticketSummary(adminId || "anon"),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const res = queryDemoAdminTickets({
          datePreset: "all",
          sort: "newest",
          page: 1,
          limit: 1,
        });
        return Promise.resolve(
          res.summary ?? { total: 0, open: 0, inProgress: 0, resolved: 0 }
        );
      }
      return adminTicketsService.getTicketSummary(signal);
    },
    enabled: isAdmin,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });

  return {
    ...query,
    summary: query.data ?? null,
    unresolvedCount: query.data
      ? query.data.open + query.data.inProgress
      : 0,
  };
}

export function useAdminTicketDetails(ticketId: string, enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled &&
    isAuthenticated &&
    role === "admin" &&
    adminId.length > 0 &&
    Boolean(ticketId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminSupportTicketDetails, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.ticketDetail(adminId || "anon", ticketId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminTicketDetails(ticketId));
      }
      return adminTicketsService.getTicketDetails(ticketId, signal);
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
    ticket: query.data ?? null,
    isDemoPreview,
  };
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    AdminSupportTicketDetails,
    unknown,
    { ticketId: string; payload: UpdateTicketStatusPayload }
  >({
    retry: false,
    mutationFn: async ({ ticketId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_TICKET_UPDATE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoAdminTicketStatus(ticketId, payload);
        }
        return await adminTicketsService.updateTicketStatus(ticketId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.ticketDetail(adminId, updated.id),
          updated
        );
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.ticketsRoot(adminId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.ticketSummary(adminId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.analyticsRoot(adminId),
        });
      }

      toast.success(
        `Ticket ${updated.ticketId} marked as ${updated.status}.`,
        { id: "admin-ticket-status-success" }
      );
    },
    onError: (error, variables) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_TICKET_UPDATE_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.ticketDetail(adminId, variables.ticketId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.ticketsRoot(adminId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.ticketSummary(adminId),
        });
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to update support ticket status right now. Please try again.";
      toast.error(message, { id: "admin-ticket-status-error" });
    },
  });
}
