"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/features/auth/services/auth.service";
import type {
  AuthUser,
  LoginPayload,
} from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, unknown, LoginPayload>({
    mutationFn: async (payload) => {
      const response = await authService.login({
        email: payload.email.trim(),
        password: payload.password,
      });

      const user = response.data?.user;
      if (!user) {
        throw new Error("Authentication response did not contain a valid user.");
      }

      return user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, user);
    },
  });
}
