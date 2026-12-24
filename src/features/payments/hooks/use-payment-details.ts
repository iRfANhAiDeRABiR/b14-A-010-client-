"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { getDemoPaymentDetailsById } from "@/features/payments/fixtures/demo-payments";
import { PAYMENT_QUERY_KEYS } from "@/features/payments/hooks/use-payment-status";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentDetailsRecord } from "@/features/payments/types/payment.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function usePaymentDetails(paymentId: string | undefined) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanId = paymentId?.trim() ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && Boolean(userId) && Boolean(cleanId);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PaymentDetailsRecord, ApiClientError>({
    queryKey: PAYMENT_QUERY_KEYS.detail(userId || "anon", cleanId || "none"),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoPaymentDetailsById(cleanId));
      }

      return paymentService.getPaymentById(cleanId, signal);
    },
    enabled: isEligiblePatient,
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

  const isNotFound =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 404;

  const isForbidden =
    query.isError &&
    isApiClientError(query.error) &&
    query.error.status === 403;

  return {
    ...query,
    payment: query.data ?? null,
    isNotFound,
    isForbidden,
    isDemoPreview,
  };
}
