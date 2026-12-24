"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { queryDemoPaymentHistory } from "@/features/payments/fixtures/demo-payments";
import { PAYMENT_QUERY_KEYS } from "@/features/payments/hooks/use-payment-status";
import { paymentService } from "@/features/payments/services/payment.service";
import type {
  PatientPaymentFilters,
  PaymentHistoryResponse,
} from "@/features/payments/types/payment.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function usePaymentHistory(filters: PatientPaymentFilters) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PaymentHistoryResponse, ApiClientError>({
    queryKey: PAYMENT_QUERY_KEYS.history(userId || "anon", filters),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(queryDemoPaymentHistory(filters));
      }

      return paymentService.getPaymentHistory(filters, signal);
    },
    enabled: isEligiblePatient,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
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
    payments: query.data?.data ?? [],
    meta: query.data?.meta ?? {
      page: filters.page,
      limit: filters.limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
    isDemoPreview,
  };
}
