import { api } from "@/lib/api";
import type {
  AnalyticsFilters,
  OperatorAnalyticsData,
  OperatorAnalyticsResponse,
} from "@/features/analytics/types/analytics.types";

const ANALYTICS_ENDPOINTS = {
  OPERATOR: "/analytics/operator",
} as const;

export const analyticsService = {
  /**
   * Calls the mandatory MongoDB aggregation endpoint (GET /api/analytics/operator).
   * Doctor identity is strictly resolved server-side from HttpOnly JWT cookies —
   * NEVER passes browser-editable doctor identifiers.
   */
  async getOperatorAnalytics(
    filters: AnalyticsFilters,
    signal?: AbortSignal
  ): Promise<OperatorAnalyticsData> {
    const params: Record<string, string> = {};

    if (filters.dateFrom) {
      params.dateFrom = filters.dateFrom;
    }
    if (filters.dateTo) {
      params.dateTo = filters.dateTo;
    }
    if (filters.groupBy) {
      params.groupBy = filters.groupBy;
    }

    const response = await api.get<OperatorAnalyticsResponse>(
      ANALYTICS_ENDPOINTS.OPERATOR,
      { params, signal }
    );
    return response.data;
  },
};
