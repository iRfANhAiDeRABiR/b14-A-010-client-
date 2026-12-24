"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getDemoAdminTransactionDetails,
  queryDemoAdminTransactions,
} from "@/features/admin/fixtures/demo-admin-operations";
import { ADMIN_QUERY_KEYS } from "@/features/admin/hooks/query-keys";
import { adminTransactionsService } from "@/features/admin/services/adminTransactions.service";
import type {
  AdminTransactionDetails,
  AdminTransactionFilters,
  AdminTransactionsResponse,
} from "@/features/admin/types/admin-operations.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { triggerAuthenticatedBlobDownload } from "@/lib/download.utils";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useAdminTransactions(
  filters: AdminTransactionFilters,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled && isAuthenticated && role === "admin" && adminId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminTransactionsResponse, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.transactions(adminId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoAdminTransactions(filters));
      }
      return adminTransactionsService.getTransactions(filters, signal);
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
    transactions: query.data?.data ?? [],
    meta: query.data?.meta,
    summary: query.data?.summary,
    isDemoPreview,
  };
}

export function useAdminTransactionDetails(
  transactionId: string,
  enabled = true
) {
  const { user, isAuthenticated, role } = useAuth();
  const adminId = user?.id ?? "";
  const isAdmin =
    enabled &&
    isAuthenticated &&
    role === "admin" &&
    adminId.length > 0 &&
    Boolean(transactionId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<AdminTransactionDetails, ApiClientError>({
    queryKey: ADMIN_QUERY_KEYS.transactionDetail(
      adminId || "anon",
      transactionId
    ),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoAdminTransactionDetails(transactionId));
      }
      return adminTransactionsService.getTransactionDetails(
        transactionId,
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
    transaction: query.data ?? null,
    isDemoPreview,
  };
}

/**
 * Authorized payment receipt downloader. Never generates fake client-side PDFs
 * and restricts eligibility strictly to Paid/verified transactions.
 */
export function useAdminReceiptDownload() {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const inFlightRef = React.useRef(false);

  const downloadReceipt = React.useCallback(
    async (transactionId: string, referenceLabel?: string | null) => {
      if (inFlightRef.current) {
        return;
      }
      inFlightRef.current = true;
      setDownloadingId(transactionId);

      try {
        const result =
          await adminTransactionsService.downloadAuthorizedReceipt(
            transactionId,
            referenceLabel || `CareSync-Receipt-${transactionId}`
          );
        triggerAuthenticatedBlobDownload(result.blob, result.filename);
        toast.success("Official payment receipt downloaded.", {
          id: "admin-receipt-download-success",
        });
      } catch (error) {
        const message = isApiClientError(error)
          ? error.message
          : "Receipt download is unavailable until the backend PDF endpoint responds.";
        toast.error(message, { id: "admin-receipt-download-error" });
      } finally {
        inFlightRef.current = false;
        setDownloadingId(null);
      }
    },
    []
  );

  return { downloadingId, downloadReceipt };
}
