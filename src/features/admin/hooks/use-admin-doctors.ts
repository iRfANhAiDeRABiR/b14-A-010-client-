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
  approveDemoAdminDoctor,
  fetchDemoCredentialDocument,
  getDemoAdminDoctorDetails,
  queryDemoAdminDoctors,
  rejectDemoAdminDoctor,
  verifyDemoAdminDoctor,
} from "@/features/admin/fixtures/demo-admin";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminDoctorsService } from "@/features/admin/services/adminDoctors.service";
import type {
  AdminDoctorFilters,
  AdminDoctorsResponse,
  ApproveDoctorPayload,
  DoctorReviewDetails,
  RejectDoctorPayload,
  VerifyDoctorPayload,
} from "@/features/admin/types/admin.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { DEPARTMENT_QUERY_KEYS } from "@/features/departments/hooks/use-departments";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminDoctors(filters: AdminDoctorFilters, enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminDoctorsResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.doctorsList(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminDoctors(filters));
      }
      return adminDoctorsService.getDoctors(filters, signal);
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
    doctors: query.data?.data ?? [],
    meta: query.data?.meta,
    summary: query.data?.summary,
    isDemoPreview,
  };
}

export function useAdminPendingDoctorCount(enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  return useQuery<number, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.pendingDoctorCount(adminId || "anon"),
    queryFn: async ({ signal }) => {
      const filters: AdminDoctorFilters = {
        tab: "pending",
        verification: "all",
        accountStatus: "all",
        sort: "newest",
        page: 1,
        limit: 1,
      };
      const response = isDemoPreview
        ? queryDemoAdminDoctors(filters)
        : await adminDoctorsService.getDoctors(filters, signal);

      return response.summary?.pendingApplications ?? response.meta?.total ?? 0;
    },
    enabled: isAdmin,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useAdminDoctorDetails(doctorId: string, enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled &&
    isAuthenticated &&
    role === "admin" &&
    adminId.length > 0 &&
    Boolean(doctorId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<DoctorReviewDetails, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.doctorDetail(adminId || "anon", doctorId),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminDoctorDetails(doctorId));
      }
      return adminDoctorsService.getDoctorDetails(doctorId, signal);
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
    doctor: query.data ?? null,
    isDemoPreview,
  };
}

function invalidateDoctorRelatedCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  adminId: string,
  doctorId: string
) {
  if (adminId) {
    void queryClient.invalidateQueries({
      queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
    });
    void queryClient.invalidateQueries({
      queryKey: ADMIN_QUERY_KEYS.usersRoot(adminId),
    });
  }
  void queryClient.invalidateQueries({ queryKey: DOCTOR_QUERY_KEYS.all });
  void queryClient.invalidateQueries({ queryKey: ["doctor", doctorId] });
  void queryClient.invalidateQueries({ queryKey: DEPARTMENT_QUERY_KEYS.all });
}

export function useApproveDoctor() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    DoctorReviewDetails,
    unknown,
    { doctorId: string; payload: ApproveDoctorPayload }
  >({
    retry: false,
    mutationFn: async ({ doctorId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_APPROVE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return approveDemoAdminDoctor(doctorId, payload);
        }
        return await adminDoctorsService.approveDoctor(doctorId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.doctorDetail(adminId, updated.id),
          updated
        );
      }
      invalidateDoctorRelatedCaches(queryClient, adminId, updated.id);
      toast.success(`${updated.name}'s doctor application has been approved.`, {
        id: "admin-doctor-approve-success",
      });
    },
    onError: (error, variables) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_APPROVE_BLOCKED"
      ) {
        return;
      }
      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorDetail(adminId, variables.doctorId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
        });
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to approve doctor application right now. Please try again.";
      toast.error(message, { id: "admin-doctor-approve-error" });
    },
  });
}

export function useRejectDoctor() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    DoctorReviewDetails,
    unknown,
    { doctorId: string; payload: RejectDoctorPayload }
  >({
    retry: false,
    mutationFn: async ({ doctorId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_REJECT_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return rejectDemoAdminDoctor(doctorId, payload);
        }
        return await adminDoctorsService.rejectDoctor(doctorId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.doctorDetail(adminId, updated.id),
          updated
        );
      }
      invalidateDoctorRelatedCaches(queryClient, adminId, updated.id);
      toast.success(
        `${updated.name}'s doctor application has been marked rejected.`,
        { id: "admin-doctor-reject-success" }
      );
    },
    onError: (error, variables) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_REJECT_BLOCKED"
      ) {
        return;
      }
      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorDetail(adminId, variables.doctorId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
        });
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to reject doctor application right now. Please try again.";
      toast.error(message, { id: "admin-doctor-reject-error" });
    },
  });
}

export function useVerifyDoctor() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? "";
  const inFlightRef = React.useRef(false);

  return useMutation<
    DoctorReviewDetails,
    unknown,
    { doctorId: string; payload: VerifyDoctorPayload }
  >({
    retry: false,
    mutationFn: async ({ doctorId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_VERIFY_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return verifyDemoAdminDoctor(doctorId, payload);
        }
        return await adminDoctorsService.verifyDoctor(doctorId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      if (adminId) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.doctorDetail(adminId, updated.id),
          updated
        );
      }
      invalidateDoctorRelatedCaches(queryClient, adminId, updated.id);
      toast.success(
        updated.isVerified
          ? `Verification badge granted to ${updated.name}.`
          : `Verification badge removed from ${updated.name}.`,
        { id: "admin-doctor-verify-success" }
      );
    },
    onError: (error, variables) => {
      if (
        error instanceof Error &&
        error.message === "DUPLICATE_VERIFY_BLOCKED"
      ) {
        return;
      }
      if (isApiClientError(error) && error.status === 409 && adminId) {
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorDetail(adminId, variables.doctorId),
        });
        void queryClient.invalidateQueries({
          queryKey: ADMIN_QUERY_KEYS.doctorsRoot(adminId),
        });
      }
      const message = isApiClientError(error)
        ? error.message
        : "Unable to update verification badge right now. Please try again.";
      toast.error(message, { id: "admin-doctor-verify-error" });
    },
  });
}

export interface CredentialPreviewState {
  documentId: string;
  title: string;
  filename: string;
  mimeType: string;
  objectUrl: string;
}

export function useCredentialDocumentViewer(doctorId: string) {
  const [preview, setPreview] = React.useState<CredentialPreviewState | null>(
    null
  );
  const [isLoadingId, setIsLoadingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const activeUrlRef = React.useRef<string | null>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const revokeActiveUrl = React.useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      revokeActiveUrl();
    };
  }, [revokeActiveUrl]);

  const closePreview = React.useCallback(() => {
    abortControllerRef.current?.abort();
    revokeActiveUrl();
    setPreview(null);
    setError(null);
  }, [revokeActiveUrl]);

  const loadDocument = React.useCallback(
    async (
      documentId: string,
      title: string,
      fallbackFilename: string,
      mode: "preview" | "download"
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsLoadingId(documentId);
      setError(null);

      try {
        const result = isDevelopmentDemoModeEnabled()
          ? fetchDemoCredentialDocument(doctorId, documentId, fallbackFilename)
          : await adminDoctorsService.fetchCredentialDocument(
              doctorId,
              documentId,
              fallbackFilename,
              controller.signal
            );

        if (controller.signal.aborted) {
          return;
        }

        const url = URL.createObjectURL(result.blob);

        if (mode === "download") {
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = result.filename;
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          toast.success("Credential document downloaded.", {
            id: "admin-doc-download-success",
          });
          return;
        }

        revokeActiveUrl();
        activeUrlRef.current = url;
        setPreview({
          documentId,
          title,
          filename: result.filename,
          mimeType: result.mimeType,
          objectUrl: url,
        });
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        if (isApiClientError(err) && err.isCanceled) {
          return;
        }
        const message = isApiClientError(err)
          ? err.message
          : "Unable to load credential document securely right now.";
        setError(message);
        toast.error(message, { id: "admin-doc-preview-error" });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingId(null);
        }
      }
    },
    [doctorId, revokeActiveUrl]
  );

  return {
    preview,
    isLoadingId,
    error,
    loadDocument,
    closePreview,
  };
}
