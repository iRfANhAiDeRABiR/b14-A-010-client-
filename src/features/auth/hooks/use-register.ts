"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/features/auth/services/auth.service";
import type {
  AuthUser,
  RegisterPayload,
} from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, unknown, RegisterPayload>({
    mutationFn: async (payload) => {
      const response = await authService.register({
        name: payload.name.trim(),
        email: payload.email.trim(),
        password: payload.password,
        role: payload.role,
        profileImage: payload.profileImage.trim(),
      });

      const user = response.data?.user;
      if (!user) {
        throw new Error("Registration response did not contain a valid user.");
      }

      return user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, user);
    },
  });
}
