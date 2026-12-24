import type { AxiosProgressEvent } from "axios";

import { api } from "@/lib/api";
import type {
  AvatarUploadResponse,
  AvatarUploadResult,
  ProfileResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
  UserProfile,
} from "@/features/profile/types/profile.types";

const PROFILE_ENDPOINTS = {
  ROOT: "/profile",
  AVATAR: "/profile/avatar",
} as const;

export const profileService = {
  async getProfile(signal?: AbortSignal): Promise<UserProfile> {
    const response = await api.get<ProfileResponse>(PROFILE_ENDPOINTS.ROOT, {
      signal,
    });
    return response.data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
    // Strictly send ONLY permitted editable fields (never role, accountStatus, or verification flags)
    const safePayload: UpdateProfilePayload = {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      bio: payload.bio.trim(),
    };

    const response = await api.patch<UpdateProfileResponse, UpdateProfilePayload>(
      PROFILE_ENDPOINTS.ROOT,
      safePayload
    );

    return response.data;
  },

  async uploadAvatar(
    file: File,
    options?: {
      onUploadProgress?: (percent: number | null) => void;
      signal?: AbortSignal;
    }
  ): Promise<AvatarUploadResult> {
    const formData = new FormData();
    formData.append("avatar", file);

    // Express backend securely uploads to ImgBB and persists the public URL in MongoDB.
    // Content-Type boundary is generated automatically by Axios / browser.
    const response = await api.postForm<AvatarUploadResponse>(
      PROFILE_ENDPOINTS.AVATAR,
      formData,
      {
        signal: options?.signal,
        timeout: 45_000,
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          if (!options?.onUploadProgress) {
            return;
          }
          if (progressEvent.total && progressEvent.total > 0) {
            const pct = Math.min(
              100,
              Math.round((progressEvent.loaded * 100) / progressEvent.total)
            );
            options.onUploadProgress(pct);
          } else {
            options.onUploadProgress(null);
          }
        },
      }
    );

    if (!response?.data?.profileImage) {
      throw new Error("Invalid avatar upload confirmation received.");
    }

    return response.data;
  },
};
