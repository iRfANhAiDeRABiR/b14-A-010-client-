import type { ApiResponse } from "@/types";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";

export interface SavedSpecialistRecord extends PublicDoctor {
  savedAt?: string;
}

export interface ToggleSavedSpecialistData {
  doctorId: string;
  saved: boolean;
}

export type SavedSpecialistsResponse = ApiResponse<SavedSpecialistRecord[]>;
export type ToggleSavedSpecialistResponse =
  ApiResponse<ToggleSavedSpecialistData>;
