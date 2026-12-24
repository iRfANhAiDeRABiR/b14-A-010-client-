"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { getDemoPaymentSummary } from "@/features/payments/fixtures/demo-payments";
import { PAYMENT_QUERY_KEYS } from "@/features/payments/hooks/use-payment-status";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PatientPaymentSummary } from "@/features/payments/types/payment.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function usePaymentSummary(enabled = true) {
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const isEligiblePatient =
    enabled && isAuthenticated && role === "patient" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<PatientPaymentSummary, ApiClientError>({
    queryKey: PAYMENT_QUERY_KEYS.summary(userId || "anon"),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve(getDemoPaymentSummary());
      }

      return paymentService.getPaymentSummary(signal);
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

  return {
    ...query,
    summary: query.data ?? null,
    isDemoPreview,
  };
}
