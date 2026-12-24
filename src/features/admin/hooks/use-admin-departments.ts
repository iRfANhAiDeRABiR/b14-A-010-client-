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
  createDemoAdminDepartment,
  deleteDemoAdminDepartment,
  queryDemoAdminDepartments,
  updateDemoAdminDepartment,
} from "@/features/admin/fixtures/demo-admin";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminDepartmentsService } from "@/features/admin/services/adminDepartments.service";
import type {
  AdminDepartment,
  AdminDepartmentFilters,
  AdminDepartmentsResponse,
  CreateDepartmentPayload,
  UpdateDepartmentPayload,
} from "@/features/admin/types/admin.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { DEPARTMENT_QUERY_KEYS } from "@/features/departments/hooks/use-departments";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminDepartments(
  filters: AdminDepartmentFilters,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminDepartmentsResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.departmentsList(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminDepartments(filters));
      }
      return adminDepartmentsService.getDepartments(filters, signal);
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
    departments: query.data?.data ?? [],
    summary: query.data?.summary,
    isDemoPreview,
  };
}

function invalidateDepartmentCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  adminId: string
) {
  if (adminId) {
    void queryClient.invalidateQueries({
      queryKey: ADMIN_QUERY_KEYS.departmentsRoot(adminId),
    });
    void queryClient.invalidateQueries({
      queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
    });
  }
  void queryClient.invalidateQueries({ queryKey: DEPARTMENT_QUERY_KEYS.all });
  void queryClient.invalidateQueries({ queryKey: DOCTOR_QUERY_KEYS.all });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<AdminDepartment, unknown, CreateDepartmentPayload>({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_CREATE_DEPT_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return createDemoAdminDepartment(payload);
        }
        return await adminDepartmentsService.createDepartment(payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (created) => {
      invalidateDepartmentCaches(queryClient, adminId);
      toast.success(`Department "${created.name}" has been created.`, {
        id: "admin-dept-create-success",
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_CREATE_DEPT_BLOCKED"
      ) {
        return;
      }
      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.departmentsRoot(adminId),
        });
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to create medical department right now. Please try again.";
      toast.error(message, { id: "admin-dept-create-error" });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    AdminDepartment,
    unknown,
    { departmentId: string; payload: UpdateDepartmentPayload }
  >({
    retry: false,
    mutationFn: async ({ departmentId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_UPDATE_DEPT_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoAdminDepartment(departmentId, payload);
        }
        return await adminDepartmentsService.updateDepartment(
          departmentId,
          payload
        );
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      invalidateDepartmentCaches(queryClient, adminId);
      toast.success(`Department "${updated.name}" updated successfully.`, {
        id: "admin-dept-update-success",
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_UPDATE_DEPT_BLOCKED"
      ) {
        return;
      }
      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.departmentsRoot(adminId),
        });
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to update medical department right now. Please try again.";
      toast.error(message, { id: "admin-dept-update-error" });
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<void, unknown, string>({
    retry: false,
    mutationFn: async (departmentId) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_DELETE_DEPT_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          deleteDemoAdminDepartment(departmentId);
          return;
        }
        await adminDepartmentsService.deleteDepartment(departmentId);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: () => {
      invalidateDepartmentCaches(queryClient, adminId);
      toast.success("Medical department deleted permanently.", {
        id: "admin-dept-delete-success",
      });
    },
    onError: (error) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_DELETE_DEPT_BLOCKED"
      ) {
        return;
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to delete department right now. Please try again.";
      toast.error(message, { id: "admin-dept-delete-error" });
    },
  });
}
