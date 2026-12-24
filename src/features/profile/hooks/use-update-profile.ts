"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";
import { profileQueryKey } from "@/features/profile/hooks/use-profile";
import { profileService } from "@/features/profile/services/profile.service";
import type {
  UpdateProfilePayload,
  UserProfile,
} from "@/features/profile/types/profile.types";
import { isApiClientError } from "@/lib/api";

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<UserProfile, unknown, UpdateProfilePayload>({
    retry: false,
    mutationFn: (payload) => profileService.updateProfile(payload),
    onSuccess: (updatedProfile) => {
      const targetUserId = updatedProfile.id || user?.id;
      if (targetUserId) {
        queryClient.setQueryData<UserProfile>(
          profileQueryKey(targetUserId),
          updatedProfile
        );
      }

      // Synchronize the authenticated user cache so sidebar, header, account menu,
      // and public navbar immediately reflect the updated name & photo.
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, (current) => {
        if (!current) {
          return current;
        }
        return {
          ...current,
          name: updatedProfile.name,
          profileImage: updatedProfile.profileImage ?? current.profileImage,
          updatedAt: updatedProfile.updatedAt ?? current.updatedAt,
        };
      });

      toast.success("Your profile has been updated successfully.", {
        id: "profile-update-success",
      });
    },
    onError: (error) => {
      const message = isApiClientError(error)
        ? error.message
        : "Unable to update your profile right now. Please try again.";
      toast.error(message, { id: "profile-update-error" });
    },
  });
}
