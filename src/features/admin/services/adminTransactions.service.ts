import { api, type DownloadPdfResult } from "@/lib/api";
import { paymentService } from "@/features/payments/services/payment.service";
import type {
  AdminTransactionDetailResponse,
  AdminTransactionDetails,
  AdminTransactionFilters,
  AdminTransactionsResponse,
} from "@/features/admin/types/admin-operations.types";

const ADMIN_TRANSACTION_ENDPOINTS = {
  ROOT: "/admin/transactions",
  DETAIL: (transactionId: string) =>
    `/admin/transactions/${encodeURIComponent(transactionId)}`,
} as const;

export const adminTransactionsService = {
  async getTransactions(
    filters: AdminTransactionFilters,
    signal?: AbortSignal
  ): Promise<AdminTransactionsResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.status) {
      params.status = filters.status;
    }
    if (filters.gateway?.trim()) {
      params.gateway = filters.gateway.trim();
    }
    if (
      typeof filters.minAmount === "number" &&
      Number.isFinite(filters.minAmount)
    ) {
      params.minAmount = filters.minAmount;
    }
    if (
      typeof filters.maxAmount === "number" &&
      Number.isFinite(filters.maxAmount)
    ) {
      params.maxAmount = filters.maxAmount;
    }
    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }

    return api.get<AdminTransactionsResponse>(
      ADMIN_TRANSACTION_ENDPOINTS.ROOT,
      { params, signal }
    );
  },

  async getTransactionDetails(
    transactionId: string,
    signal?: AbortSignal
  ): Promise<AdminTransactionDetails> {
    const response = await api.get<AdminTransactionDetailResponse>(
      ADMIN_TRANSACTION_ENDPOINTS.DETAIL(transactionId),
      { signal }
    );
    return response.data;
  },

  async downloadAuthorizedReceipt(
    transactionId: string,
    fallbackFilename?: string,
    signal?: AbortSignal
  ): Promise<DownloadPdfResult> {
    return paymentService.downloadPaymentReceipt(
      transactionId,
      fallbackFilename,
      signal
    );
  },
};
