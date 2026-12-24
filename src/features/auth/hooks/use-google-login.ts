"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/features/auth/services/auth.service";
import type {
  AuthUser,
  GoogleLoginPayload,
} from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";

export function useGoogleLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, unknown, GoogleLoginPayload>({
    mutationFn: async (payload) => {
      const response = await authService.googleLogin(payload);

      const user = response.data?.user;
      if (!user) {
        throw new Error(
          "Google authentication response did not contain a valid user."
        );
      }

      return user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, user);
    },
  });
}
