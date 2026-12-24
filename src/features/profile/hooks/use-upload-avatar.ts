"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";
import { profileQueryKey } from "@/features/profile/hooks/use-profile";
import { profileService } from "@/features/profile/services/profile.service";
import type {
  AvatarUploadResult,
  UserProfile,
} from "@/features/profile/types/profile.types";
import { isApiClientError } from "@/lib/api";

export type AvatarUploadStage = "idle" | "uploading" | "processing";

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? "";

  const [progress, setProgress] = React.useState<number | null>(null);
  const [stage, setStage] = React.useState<AvatarUploadStage>("idle");
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const mutation = useMutation<AvatarUploadResult, unknown, File>({
    retry: false,
    mutationFn: async (file) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStage("uploading");
      setProgress(0);

      return profileService.uploadAvatar(file, {
        signal: controller.signal,
        onUploadProgress: (pct) => {
          setProgress(pct);
          if (pct !== null && pct >= 100) {
            setStage("processing");
          }
        },
      });
    },
    onSuccess: (result) => {
      const nextUrl = result.profileImage;

      if (userId) {
        queryClient.setQueryData<UserProfile | undefined>(
          profileQueryKey(userId),
          (current) =>
            current ? { ...current, profileImage: nextUrl } : current
        );
      }

      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, (current) =>
        current ? { ...current, profileImage: nextUrl } : current
      );

      toast.success("Profile image updated successfully.", {
        id: "avatar-upload-success",
      });
    },
    onError: (error) => {
      if (isApiClientError(error) && error.isCanceled) {
        toast.info("Image upload cancelled.", { id: "avatar-upload-cancel" });
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to upload your profile image right now. Please try again.";
      toast.error(message, { id: "avatar-upload-error" });
    },
    onSettled: () => {
      abortControllerRef.current = null;
      setStage("idle");
      setProgress(null);
    },
  });

  const cancelUpload = React.useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  React.useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    ...mutation,
    progress,
    stage,
    cancelUpload,
  };
}
