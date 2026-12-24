import { api } from "@/lib/api";
import type {
  SavedSpecialistRecord,
  SavedSpecialistsResponse,
  ToggleSavedSpecialistData,
  ToggleSavedSpecialistResponse,
} from "@/features/saved-specialists/types/saved-specialist.types";

const SAVED_SPECIALIST_ENDPOINTS = {
  LIST: "/saved-specialists",
  BY_DOCTOR: (doctorId: string) =>
    `/saved-specialists/${encodeURIComponent(doctorId)}`,
} as const;

export const savedDoctorService = {
  async getSavedSpecialists(
    signal?: AbortSignal
  ): Promise<SavedSpecialistRecord[]> {
    const response = await api.get<SavedSpecialistsResponse>(
      SAVED_SPECIALIST_ENDPOINTS.LIST,
      { signal }
    );
    return Array.isArray(response.data) ? response.data : [];
  },

  async saveSpecialist(doctorId: string): Promise<ToggleSavedSpecialistData> {
    const response = await api.put<ToggleSavedSpecialistResponse>(
      SAVED_SPECIALIST_ENDPOINTS.BY_DOCTOR(doctorId)
    );
    return response.data ?? { doctorId, saved: true };
  },

  async removeSavedSpecialist(
    doctorId: string
  ): Promise<ToggleSavedSpecialistData> {
    const response = await api.delete<ToggleSavedSpecialistResponse>(
      SAVED_SPECIALIST_ENDPOINTS.BY_DOCTOR(doctorId)
    );
    return response.data ?? { doctorId, saved: false };
  },
};
