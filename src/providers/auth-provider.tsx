"use client";

import * as React from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AuthContext } from "@/features/auth/hooks/use-auth";
import { useGoogleLogin } from "@/features/auth/hooks/use-google-login";
import { useLogin } from "@/features/auth/hooks/use-login";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { useRegister } from "@/features/auth/hooks/use-register";
import { authService } from "@/features/auth/services/auth.service";
import type {
  AuthenticationState,
  AuthStatus,
  AuthUser,
  GoogleLoginPayload,
  LoginPayload,
  RegisterPayload,
} from "@/features/auth/types/auth.types";
import {
  AUTH_QUERY_KEY,
  isBackendUnavailableError,
  isUnauthenticatedError,
} from "@/features/auth/utils/auth.utils";
import type { ApiClientError } from "@/lib/api";
import { publicEnv } from "@/lib/env";

interface AuthProviderProps {
  children: React.ReactNode;
}

function AuthStateProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const wasAuthenticatedRef = React.useRef(false);
  const manualLogoutInProgressRef = React.useRef(false);
  const previousUserIdRef = React.useRef<string | null>(null);

  const authQuery = useQuery<AuthUser | null, ApiClientError>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        const response = await authService.getCurrentUser(signal);
        return response.data?.user ?? null;
      } catch (error) {
        if (isUnauthenticatedError(error)) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const googleLoginMutation = useGoogleLogin();
  const logoutMutation = useLogout({
    onBeforeClear: () => {
      manualLogoutInProgressRef.current = true;
      wasAuthenticatedRef.current = false;
    },
  });

  const user = authQuery.data ?? null;
  const currentUserId = user?.id ?? null;

  React.useEffect(() => {
    const prevId = previousUserIdRef.current;
    if (prevId && prevId !== currentUserId) {
      // Prevent any cached private user records from leaking across accounts or expired sessions
      queryClient.removeQueries({ queryKey: ["saved-specialists"] });
      queryClient.removeQueries({ queryKey: ["profile"] });
      queryClient.removeQueries({ queryKey: ["operator-profile"] });
      queryClient.removeQueries({ queryKey: ["operator-slots"] });
      queryClient.removeQueries({ queryKey: ["operator-slot"] });
      queryClient.removeQueries({ queryKey: ["operator-schedule-summary"] });
      queryClient.removeQueries({ queryKey: ["operator-analytics"] });
      queryClient.removeQueries({ queryKey: ["operator-appointments"] });
      queryClient.removeQueries({ queryKey: ["operator-appointment"] });
      queryClient.removeQueries({ queryKey: ["operator-queue-summary"] });
      queryClient.removeQueries({ queryKey: ["operator-prescription"] });
      queryClient.removeQueries({ queryKey: ["operator-consultation-notes"] });
      queryClient.removeQueries({ queryKey: ["appointments"] });
      queryClient.removeQueries({ queryKey: ["appointment-detail"] });
      queryClient.removeQueries({ queryKey: ["patient-analytics"] });
      queryClient.removeQueries({ queryKey: ["patient-appointments"] });
      queryClient.removeQueries({ queryKey: ["prescription"] });
      queryClient.removeQueries({ queryKey: ["consultation-notes"] });
      queryClient.removeQueries({ queryKey: ["appointment-meeting"] });
      queryClient.removeQueries({ queryKey: ["payment-status"] });
      queryClient.removeQueries({ queryKey: ["payment-details"] });
      queryClient.removeQueries({ queryKey: ["payment-history"] });
      queryClient.removeQueries({ queryKey: ["payment-summary"] });
      queryClient.removeQueries({ queryKey: ["invoice-details"] });
      queryClient.removeQueries({ queryKey: ["payments"] });
      queryClient.removeQueries({ queryKey: ["admin"] });
    }
    previousUserIdRef.current = currentUserId;
  }, [currentUserId, queryClient]);

  React.useEffect(() => {
    if (user) {
      wasAuthenticatedRef.current = true;
      manualLogoutInProgressRef.current = false;
      return;
    }

    if (
      !authQuery.isPending &&
      !authQuery.isError &&
      wasAuthenticatedRef.current &&
      !manualLogoutInProgressRef.current
    ) {
      wasAuthenticatedRef.current = false;
      queryClient.removeQueries({ queryKey: ["saved-specialists"] });
      queryClient.removeQueries({ queryKey: ["profile"] });
      queryClient.removeQueries({ queryKey: ["operator-profile"] });
      queryClient.removeQueries({ queryKey: ["operator-slots"] });
      queryClient.removeQueries({ queryKey: ["operator-slot"] });
      queryClient.removeQueries({ queryKey: ["operator-schedule-summary"] });
      queryClient.removeQueries({ queryKey: ["operator-analytics"] });
      queryClient.removeQueries({ queryKey: ["operator-appointments"] });
      queryClient.removeQueries({ queryKey: ["operator-appointment"] });
      queryClient.removeQueries({ queryKey: ["operator-queue-summary"] });
      queryClient.removeQueries({ queryKey: ["operator-prescription"] });
      queryClient.removeQueries({ queryKey: ["operator-consultation-notes"] });
      queryClient.removeQueries({ queryKey: ["appointments"] });
      queryClient.removeQueries({ queryKey: ["appointment-detail"] });
      queryClient.removeQueries({ queryKey: ["patient-analytics"] });
      queryClient.removeQueries({ queryKey: ["patient-appointments"] });
      queryClient.removeQueries({ queryKey: ["prescription"] });
      queryClient.removeQueries({ queryKey: ["consultation-notes"] });
      queryClient.removeQueries({ queryKey: ["appointment-meeting"] });
      queryClient.removeQueries({ queryKey: ["payment-status"] });
      queryClient.removeQueries({ queryKey: ["payment-details"] });
      queryClient.removeQueries({ queryKey: ["payment-history"] });
      queryClient.removeQueries({ queryKey: ["payment-summary"] });
      queryClient.removeQueries({ queryKey: ["invoice-details"] });
      queryClient.removeQueries({ queryKey: ["payments"] });
      queryClient.removeQueries({ queryKey: ["admin"] });
      toast.info("Your session has expired. Please sign in again.");
    }
  }, [user, authQuery.isPending, authQuery.isError, queryClient]);

  const login = React.useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      return loginMutation.mutateAsync(payload);
    },
    [loginMutation]
  );

  const register = React.useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      return registerMutation.mutateAsync(payload);
    },
    [registerMutation]
  );

  const googleLogin = React.useCallback(
    async (payload: GoogleLoginPayload): Promise<AuthUser> => {
      return googleLoginMutation.mutateAsync(payload);
    },
    [googleLoginMutation]
  );

  const logout = React.useCallback(async (): Promise<void> => {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      manualLogoutInProgressRef.current = false;
    }
  }, [logoutMutation]);

  const refetchUser = React.useCallback(async (): Promise<AuthUser | null> => {
    const result = await authQuery.refetch();
    return result.data ?? null;
  }, [authQuery]);

  const isUnavailable =
    authQuery.isError &&
    !user &&
    (isBackendUnavailableError(authQuery.error) ||
      (authQuery.error?.status ?? 0) >= 500);

  let status: AuthStatus;
  if (authQuery.isPending) {
    status = "initializing";
  } else if (user) {
    status = "authenticated";
  } else if (isUnavailable || authQuery.isError) {
    status = "unavailable";
  } else {
    status = "unauthenticated";
  }

  const role = user?.role ?? null;
  const isMutationPending =
    loginMutation.isPending ||
    registerMutation.isPending ||
    googleLoginMutation.isPending ||
    logoutMutation.isPending;

  const value = React.useMemo<AuthenticationState>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      isLoading: status === "initializing",
      isPending: status === "initializing" || isMutationPending,
      isError: authQuery.isError && !user,
      isUnavailable,
      error: authQuery.error ?? null,
      role,
      isPatient: role === "patient",
      isOperator: role === "operator",
      isAdmin: role === "admin",
      login,
      register,
      googleLogin,
      logout,
      refetchUser,
    }),
    [
      user,
      status,
      isMutationPending,
      authQuery.isError,
      authQuery.error,
      isUnavailable,
      role,
      login,
      register,
      googleLogin,
      logout,
      refetchUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const googleClientId = publicEnv.googleClientId.trim();

  if (googleClientId) {
    return (
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthStateProvider>{children}</AuthStateProvider>
      </GoogleOAuthProvider>
    );
  }

  return <AuthStateProvider>{children}</AuthStateProvider>;
}
