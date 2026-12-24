"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { getDemoPaymentStatusByRef } from "@/features/payments/fixtures/demo-payments";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { ApiClientError, isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const PAYMENT_QUERY_KEYS = {
  all: ["payments"] as const,
  historyRoot: ["payment-history"] as const,
  history: (userId: string, filters: unknown) =>
    ["payment-history", userId, filters] as const,
  summaryRoot: ["payment-summary"] as const,
  summary: (userId: string) => ["payment-summary", userId] as const,
  detailRoot: ["payment-details"] as const,
  detail: (userId: string, paymentId: string) =>
    ["payment-details", userId, paymentId] as const,
  invoiceRoot: ["invoice-details"] as const,
  invoice: (userId: string, paymentId: string) =>
    ["invoice-details", userId, paymentId] as const,
  statusRoot: ["payment-status"] as const,
  status: (userId: string, reference: string) =>
    ["payment-status", userId, reference] as const,
};

export interface UsePaymentStatusOptions {
  reference: string | null;
  enabled?: boolean;
}

export function usePaymentStatus({
  reference,
  enabled = true,
}: UsePaymentStatusOptions) {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const cleanRef = reference?.trim() ?? "";
  const isEligiblePatient =
    isAuthenticated && role === "patient" && userId.length > 0;
  const isDemoPreview = isDevelopmentDemoModeEnabled();
  const invalidatedForRef = React.useRef<string | null>(null);

  const query = useQuery<PaymentStatusRecord, ApiClientError>({
    queryKey: PAYMENT_QUERY_KEYS.status(userId || "anon", cleanRef || "none"),
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        const demoRecord = getDemoPaymentStatusByRef(cleanRef);
        if (demoRecord) {
          return Promise.resolve(demoRecord);
        }
      }

      return paymentService.getPaymentStatus(cleanRef, signal);
    },
    enabled: enabled && isEligiblePatient && cleanRef.length > 0,
    staleTime: 0,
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

  // After verified payment success, invalidate dependent private caches once
  const paymentRecord = query.data ?? null;
  const paidKey =
    paymentRecord && paymentRecord.paymentStatus === "Paid"
      ? `${paymentRecord.paymentId}:${paymentRecord.appointmentStatus}`
      : null;

  React.useEffect(() => {
    if (!paidKey || !paymentRecord || invalidatedForRef.current === paidKey) {
      return;
    }

    invalidatedForRef.current = paidKey;
    void queryClient.invalidateQueries({
      queryKey: APPOINTMENT_QUERY_KEYS.detail(paymentRecord.appointmentId),
    });
    void queryClient.invalidateQueries({
      queryKey: APPOINTMENT_QUERY_KEYS.all,
    });
    void queryClient.invalidateQueries({
      queryKey: ["patient-appointments"],
    });
    void queryClient.invalidateQueries({
      queryKey: ["patient-analytics"],
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERY_KEYS.all,
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERY_KEYS.historyRoot,
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERY_KEYS.summaryRoot,
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERY_KEYS.detailRoot,
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERY_KEYS.invoiceRoot,
    });
    if (paymentRecord.doctor?.id) {
      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability", paymentRecord.doctor.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability-summary", paymentRecord.doctor.id],
      });
    }
  }, [paidKey, paymentRecord, queryClient]);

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
    payment: paymentRecord,
    isNotFound,
    isForbidden,
  };
}
