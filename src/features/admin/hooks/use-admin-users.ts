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
  changeDemoAdminUserRole,
  getDemoAdminUserDetails,
  queryDemoAdminUsers,
  updateDemoAdminUserStatus,
} from "@/features/admin/fixtures/demo-admin";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminUsersService } from "@/features/admin/services/adminUsers.service";
import type {
  AdminUserDetails,
  AdminUserFilters,
  AdminUsersResponse,
  ChangeUserRolePayload,
  UpdateAccountStatusPayload,
} from "@/features/admin/types/admin.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminUsers(filters: AdminUserFilters, enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminUsersResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.usersList(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminUsers(filters));
      }
      return adminUsersService.getUsers(filters, signal);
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
    users: query.data?.data ?? [],
    meta: query.data?.meta,
    summary: query.data?.summary,
    isDemoPreview,
  };
}

export function useAdminUserDetails(userId: string | null, enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled &&
    isAuthenticated &&
    role === "admin" &&
    adminId.length > 0 &&
    Boolean(userId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminUserDetails, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.userDetail(adminId || "anon", userId || "none"),
    queryFn: ({ signal }) => {
      if (!userId) {
        return Promise.reject(
          new ApiClientError({
            status: 400,
            message: "No user identifier selected.",
          })
        );
      }
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminUserDetails(userId));
      }
      return adminUsersService.getUserDetails(userId, signal);
    },
    enabled: isAdmin,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (isApiClientError(error) && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });

  return {
    ...query,
    userDetails: query.data ?? null,
    isDemoPreview,
  };
}

export function useChangeUserRole() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    AdminUserDetails,
    unknown,
    { userId: string; payload: ChangeUserRolePayload }
  >({
    retry: false,
    mutationFn: async ({ userId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_ROLE_CHANGE_BLOCKED"));
      }
      if (adminId && userId === adminId && payload.role !== "admin") {
        throw new ApiClientError({
          status: 400,
          code: "SELF_DEMOTION_FORBIDDEN",
          message: "You cannot remove your own administrator privileges.",
        });
      }

      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return changeDemoAdminUserRole(userId, payload, adminId);
        }
        return await adminUsersService.changeUserRole(userId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(adminId, updated.id),
          updated
        );
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.usersRoot(adminId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
        });
      }
      void queryClient.invalidateQueries({ queryKey: DOCTOR_QUERY_KEYS.all });
      toast.success(`Updated ${updated.name}'s role to ${updated.role}.`, {
        id: "admin-user-role-success",
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_ROLE_CHANGE_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.usersRoot(adminId),
        });
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to update user role right now. Please try again.";
      toast.error(message, { id: "admin-user-role-error" });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    AdminUserDetails,
    unknown,
    { userId: string; payload: UpdateAccountStatusPayload }
  >({
    retry: false,
    mutationFn: async ({ userId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_STATUS_CHANGE_BLOCKED"));
      }
      if (
        adminId &&
        userId === adminId &&
        payload.status === "suspended"
      ) {
        throw new ApiClientError({
          status: 400,
          code: "SELF_SUSPENSION_FORBIDDEN",
          message: "You cannot suspend your own administrator account.",
        });
      }

      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoAdminUserStatus(userId, payload, adminId);
        }
        return await adminUsersService.updateAccountStatus(userId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(adminId, updated.id),
          updated
        );
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.usersRoot(adminId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
        });
      }
      void queryClient.invalidateQueries({ queryKey: DOCTOR_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: ["doctor"] });

      toast.success(
        updated.accountStatus === "suspended"
          ? `${updated.name}'s account has been suspended.`
          : `${updated.name}'s account has been reactivated.`,
        { id: "admin-user-status-success" }
      );
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_STATUS_CHANGE_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.usersRoot(adminId),
        });
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to update account status right now. Please try again.";
      toast.error(message, { id: "admin-user-status-error" });
    },
  });
}
