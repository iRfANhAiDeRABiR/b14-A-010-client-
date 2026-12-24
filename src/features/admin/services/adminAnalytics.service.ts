import { api } from "@/lib/api";
import type {
  AdminAnalyticsData,
  AdminAnalyticsFilters,
  AdminAnalyticsResponse,
} from "@/features/admin/types/admin-operations.types";

const ADMIN_ANALYTICS_ENDPOINT = "/admin/analytics";

export const adminAnalyticsService = {
  async getAnalytics(
    filters: AdminAnalyticsFilters,
    signal?: AbortSignal
  ): Promise<AdminAnalyticsData> {
    const params: Record<string, string> = {};

    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }
    if (filters.interval) {
      params.interval = filters.interval;
    }
    if (filters.timezone) {
      params.timezone = filters.timezone;
    }

    const response = await api.get<AdminAnalyticsResponse>(
      ADMIN_ANALYTICS_ENDPOINT,
      { params, signal }
    );
    return response.data;
  },
};
