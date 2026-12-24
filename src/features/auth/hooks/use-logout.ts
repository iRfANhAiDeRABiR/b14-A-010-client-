"use client";

import { googleLogout } from "@react-oauth/google";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PUBLIC_ROUTES } from "@/constants/routes";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  AUTH_QUERY_KEY,
  isUnauthenticatedError,
} from "@/features/auth/utils/auth.utils";
import { clearPrivateQueryCache } from "@/lib/query-client";

export interface UseLogoutOptions {
  onBeforeClear?: () => void;
}

export function useLogout(options: UseLogoutOptions = {}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { onBeforeClear } = options;

  return useMutation<void, unknown, void>({
    mutationFn: async () => {
      try {
        await authService.logout();
      } catch (error) {
        // Treat an already-expired/absent session (401) as cleanly signed out,
        // but propagate genuine network or 5xx errors honestly.
        if (!isUnauthenticatedError(error)) {
          throw error;
        }
      }

      onBeforeClear?.();

      try {
        googleLogout();
      } catch {
        // Ignore if Google Identity Services script was not initialized.
      }

      await clearPrivateQueryCache(queryClient);
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEY, null);
    },
    onSuccess: () => {
      toast.success("You have been signed out successfully.");
      router.replace(PUBLIC_ROUTES.HOME);
      router.refresh();
    },
  });
}
