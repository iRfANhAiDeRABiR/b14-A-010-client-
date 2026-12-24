import { ApiClientError, api } from "@/lib/api";
import { initiatePaymentResultSchema } from "@/features/payments/schemas/payment.schema";
import type {
  InitiatePaymentPayload,
  InitiatePaymentResponse,
  InitiatePaymentResult,
  PaymentStatusRecord,
  PaymentStatusResponse,
} from "@/features/payments/types/payment.types";
import { validateGatewayRedirectUrl } from "@/features/payments/utils/gateway-url.utils";

const PAYMENT_ENDPOINTS = {
  INITIATE: "/payments/initiate",
  STATUS_BY_REFERENCE: (reference: string) =>
    `/payments/status/${encodeURIComponent(reference)}`,
} as const;

export const paymentService = {
  async initiatePayment(
    payload: InitiatePaymentPayload,
    options: {
      idempotencyKey: string;
      signal?: AbortSignal;
    }
  ): Promise<InitiatePaymentResult> {
    const response = await api.post<
      InitiatePaymentResponse,
      InitiatePaymentPayload
    >(
      PAYMENT_ENDPOINTS.INITIATE,
      { appointmentId: payload.appointmentId },
      {
        signal: options.signal,
        headers: {
          "Idempotency-Key": options.idempotencyKey,
        },
      }
    );

    const parsed = initiatePaymentResultSchema.safeParse(response.data);
    if (!parsed.success) {
      throw new ApiClientError({
        status: 502,
        code: "INVALID_PAYMENT_RESPONSE",
        message: "Received an incomplete payment session from the server.",
      });
    }

    const urlCheck = validateGatewayRedirectUrl(parsed.data.gatewayUrl);
    if (!urlCheck.valid || !urlCheck.url) {
      throw new ApiClientError({
        status: 502,
        code: "INVALID_GATEWAY_URL",
        message:
          urlCheck.reason ??
          "Payment gateway URL failed security validation.",
      });
    }

    return {
      ...parsed.data,
      gatewayUrl: urlCheck.url,
    };
  },

  async getPaymentStatus(
    reference: string,
    signal?: AbortSignal
  ): Promise<PaymentStatusRecord> {
    const response = await api.get<PaymentStatusResponse>(
      PAYMENT_ENDPOINTS.STATUS_BY_REFERENCE(reference),
      { signal }
    );

    return response.data;
  },
};
