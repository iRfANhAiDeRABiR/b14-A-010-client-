import { ApiClientError, api, type DownloadPdfResult } from "@/lib/api";
import { initiatePaymentResultSchema } from "@/features/payments/schemas/payment.schema";
import type {
  ConsultationInvoice,
  ConsultationInvoiceResponse,
  InitiatePaymentPayload,
  InitiatePaymentResponse,
  InitiatePaymentResult,
  PatientPaymentFilters,
  PatientPaymentSummary,
  PatientPaymentSummaryResponse,
  PaymentDetailResponse,
  PaymentDetailsRecord,
  PaymentHistoryResponse,
  PaymentStatusRecord,
  PaymentStatusResponse,
} from "@/features/payments/types/payment.types";
import { validateGatewayRedirectUrl } from "@/features/payments/utils/gateway-url.utils";
import {
  buildSafeInvoiceFilename,
  validatePdfBlobResponse,
} from "@/features/payments/utils/invoice.utils";

const PAYMENT_ENDPOINTS = {
  LIST: "/payments",
  SUMMARY: "/payments/summary",
  DETAIL: (paymentId: string) => `/payments/${encodeURIComponent(paymentId)}`,
  INVOICE: (paymentId: string) =>
    `/payments/${encodeURIComponent(paymentId)}/invoice`,
  RECEIPT: (paymentId: string) =>
    `/payments/${encodeURIComponent(paymentId)}/receipt`,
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

  async getPaymentHistory(
    filters: PatientPaymentFilters,
    signal?: AbortSignal
  ): Promise<PaymentHistoryResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.paymentStatus) {
      params.paymentStatus = filters.paymentStatus;
    }
    if (filters.gatewayStatus) {
      params.gatewayStatus = filters.gatewayStatus;
    }
    if (filters.dateFrom) {
      params.dateFrom = filters.dateFrom;
    }
    if (filters.dateTo) {
      params.dateTo = filters.dateTo;
    }

    return api.get<PaymentHistoryResponse>(PAYMENT_ENDPOINTS.LIST, {
      params,
      signal,
    });
  },

  async getPaymentSummary(signal?: AbortSignal): Promise<PatientPaymentSummary> {
    const response = await api.get<PatientPaymentSummaryResponse>(
      PAYMENT_ENDPOINTS.SUMMARY,
      { signal }
    );
    return response.data;
  },

  async getPaymentById(
    paymentId: string,
    signal?: AbortSignal
  ): Promise<PaymentDetailsRecord> {
    const response = await api.get<PaymentDetailResponse>(
      PAYMENT_ENDPOINTS.DETAIL(paymentId),
      { signal }
    );
    return response.data;
  },

  async getInvoiceDetails(
    paymentId: string,
    signal?: AbortSignal
  ): Promise<ConsultationInvoice> {
    const response = await api.get<ConsultationInvoiceResponse>(
      PAYMENT_ENDPOINTS.INVOICE(paymentId),
      { signal }
    );
    return response.data;
  },

  async downloadPaymentReceipt(
    paymentId: string,
    fallbackFilename?: string,
    signal?: AbortSignal
  ): Promise<DownloadPdfResult> {
    const result = await api.downloadPdf(
      PAYMENT_ENDPOINTS.RECEIPT(paymentId),
      buildSafeInvoiceFilename(fallbackFilename, paymentId),
      { signal }
    );

    await validatePdfBlobResponse(result.blob);
    return result;
  },
};
