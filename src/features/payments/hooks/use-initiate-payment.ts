"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { APPOINTMENT_QUERY_KEYS } from "@/features/appointments/hooks/use-create-appointment";
import { paymentService } from "@/features/payments/services/payment.service";
import type { InitiatePaymentResult } from "@/features/payments/types/payment.types";
import { gatewayNavigation } from "@/features/payments/utils/gateway-url.utils";
import { mapPaymentErrorMessage } from "@/features/payments/utils/payment-status.utils";
import { isApiClientError } from "@/lib/api";

export interface InitiatePaymentVariables {
  appointmentId: string;
  idempotencyKey: string;
}

/**
 * Initiates an SSLCommerz checkout session via `POST /api/payments/initiate`.
 * - Ref-level mutex prevents concurrent duplicate button clicks
 * - Never automatically retries ambiguous failures (`retry: false`)
 * - Validates returned gateway URL strictly before redirecting browser
 */
export function useInitiatePayment() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);
  const [isRedirecting, setIsRedirecting] = React.useState(false);

  const mutation = useMutation<
    InitiatePaymentResult,
    unknown,
    InitiatePaymentVariables
  >({
    retry: false,
    mutationFn: async ({ appointmentId, idempotencyKey }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_PAYMENT_BLOCKED"));
      }

      inFlightRef.current = true;
      try {
        return await paymentService.initiatePayment(
          { appointmentId },
          { idempotencyKey }
        );
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (result) => {
      setIsRedirecting(true);
      gatewayNavigation.redirect(result.gatewayUrl);
    },
    onError: (error, variables) => {
      setIsRedirecting(false);

      if (
        error instanceof Error &&
        error.message === "DUPLICATE_PAYMENT_BLOCKED"
      ) {
        return;
      }

      if (isApiClientError(error) && (error.status === 409 || error.status === 410)) {
        void queryClient.invalidateQueries({
          queryKey: APPOINTMENT_QUERY_KEYS.detail(variables.appointmentId),
        });
      }

      toast.error(mapPaymentErrorMessage(error), {
        id: "payment-initiate-error",
      });
    },
  });

  return {
    ...mutation,
    isRedirecting,
  };
}
