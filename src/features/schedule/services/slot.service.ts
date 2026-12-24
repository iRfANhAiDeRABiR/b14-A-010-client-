import { api } from "@/lib/api";
import type {
  ConsultationSlot,
  CreateSlotPayload,
  ScheduleFilters,
  ScheduleSummary,
  ScheduleSummaryResponse,
  SlotDetailResponse,
  SlotListResponse,
  SlotMutationResponse,
  UpdateSlotPayload,
} from "@/features/schedule/types/slot.types";

const SLOT_ENDPOINTS = {
  ROOT: "/slots",
  SUMMARY: "/slots/summary",
  DETAIL: (slotId: string) => `/slots/${encodeURIComponent(slotId)}`,
} as const;

export interface SlotListQueryParams {
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  consultationMode?: ScheduleFilters["mode"];
  status?: ScheduleFilters["status"];
  sort?: ScheduleFilters["sort"];
  page?: number;
  limit?: number;
}

export const slotService = {
  async getSlots(
    filters: SlotListQueryParams,
    signal?: AbortSignal
  ): Promise<SlotListResponse> {
    const params: Record<string, string | number> = {};

    if (filters.date) {
      params.date = filters.date;
    }
    if (filters.dateFrom) {
      params.dateFrom = filters.dateFrom;
    }
    if (filters.dateTo) {
      params.dateTo = filters.dateTo;
    }
    if (filters.consultationMode) {
      params.consultationMode = filters.consultationMode;
    }
    if (filters.status) {
      params.status = filters.status;
    }
    if (filters.sort) {
      params.sort = filters.sort;
    }
    if (typeof filters.page === "number") {
      params.page = filters.page;
    }
    if (typeof filters.limit === "number") {
      params.limit = filters.limit;
    }

    return api.get<SlotListResponse>(SLOT_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async getScheduleSummary(
    params?: { dateFrom?: string; dateTo?: string },
    signal?: AbortSignal
  ): Promise<ScheduleSummary> {
    const query: Record<string, string> = {};
    if (params?.dateFrom) {
      query.dateFrom = params.dateFrom;
    }
    if (params?.dateTo) {
      query.dateTo = params.dateTo;
    }

    const response = await api.get<ScheduleSummaryResponse>(
      SLOT_ENDPOINTS.SUMMARY,
      {
        params: Object.keys(query).length > 0 ? query : undefined,
        signal,
      }
    );
    return response.data;
  },

  async getSlotById(
    slotId: string,
    signal?: AbortSignal
  ): Promise<ConsultationSlot> {
    const response = await api.get<SlotDetailResponse>(
      SLOT_ENDPOINTS.DETAIL(slotId),
      { signal }
    );
    return response.data;
  },

  /**
   * Sends ONLY editable scheduling fields. Backend derives doctorId, doctorName,
   * clinicId, and clinicName authoritatively from the verified session.
   */
  async createSlot(
    payload: CreateSlotPayload,
    signal?: AbortSignal
  ): Promise<ConsultationSlot> {
    const cleanPayload: CreateSlotPayload = {
      date: payload.date.trim(),
      startTime: payload.startTime.trim(),
      endTime: payload.endTime.trim(),
      consultationFee: payload.consultationFee,
      consultationMode: payload.consultationMode,
    };

    const response = await api.post<SlotMutationResponse, CreateSlotPayload>(
      SLOT_ENDPOINTS.ROOT,
      cleanPayload,
      { signal }
    );
    return response.data;
  },

  async updateSlot(
    slotId: string,
    payload: UpdateSlotPayload,
    signal?: AbortSignal
  ): Promise<ConsultationSlot> {
    const cleanPayload: UpdateSlotPayload = {
      date: payload.date.trim(),
      startTime: payload.startTime.trim(),
      endTime: payload.endTime.trim(),
      consultationFee: payload.consultationFee,
      consultationMode: payload.consultationMode,
    };

    const response = await api.patch<SlotMutationResponse, UpdateSlotPayload>(
      SLOT_ENDPOINTS.DETAIL(slotId),
      cleanPayload,
      { signal }
    );
    return response.data;
  },

  async deleteSlot(slotId: string, signal?: AbortSignal): Promise<void> {
    await api.delete(SLOT_ENDPOINTS.DETAIL(slotId), { signal });
  },
};
