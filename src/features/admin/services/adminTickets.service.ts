import { api } from "@/lib/api";
import type {
  AdminSupportTicketDetailResponse,
  AdminSupportTicketDetails,
  AdminSupportTicketFilters,
  AdminSupportTicketsResponse,
  AdminSupportTicketSummary,
  UpdateTicketStatusPayload,
} from "@/features/admin/types/admin-operations.types";

const ADMIN_TICKET_ENDPOINTS = {
  ROOT: "/admin/tickets",
  DETAIL: (ticketId: string) =>
    `/admin/tickets/${encodeURIComponent(ticketId)}`,
  STATUS: (ticketId: string) =>
    `/admin/tickets/${encodeURIComponent(ticketId)}/status`,
} as const;

export const adminTicketsService = {
  async getTickets(
    filters: AdminSupportTicketFilters,
    signal?: AbortSignal
  ): Promise<AdminSupportTicketsResponse> {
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
    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }

    return api.get<AdminSupportTicketsResponse>(ADMIN_TICKET_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async getTicketSummary(
    signal?: AbortSignal
  ): Promise<AdminSupportTicketSummary> {
    const response = await this.getTickets(
      {
        datePreset: "all",
        sort: "newest",
        page: 1,
        limit: 1,
      },
      signal
    );

    return (
      response.summary ?? {
        total: response.meta?.total ?? 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
      }
    );
  },

  async getTicketDetails(
    ticketId: string,
    signal?: AbortSignal
  ): Promise<AdminSupportTicketDetails> {
    const response = await api.get<AdminSupportTicketDetailResponse>(
      ADMIN_TICKET_ENDPOINTS.DETAIL(ticketId),
      { signal }
    );
    return response.data;
  },

  async updateTicketStatus(
    ticketId: string,
    payload: UpdateTicketStatusPayload,
    signal?: AbortSignal
  ): Promise<AdminSupportTicketDetails> {
    const cleanPayload: UpdateTicketStatusPayload = {
      status: payload.status,
      ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
    };

    const response = await api.patch<
      AdminSupportTicketDetailResponse,
      UpdateTicketStatusPayload
    >(ADMIN_TICKET_ENDPOINTS.STATUS(ticketId), cleanPayload, { signal });
    return response.data;
  },
};
