"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import { profileService } from "@/features/profile/services/profile.service";
import type { UserProfile } from "@/features/profile/types/profile.types";
import { isApiClientError } from "@/lib/api";

export const PROFILE_ROOT_QUERY_KEY = ["profile"] as const;

export function profileQueryKey(userId: string) {
  return [...PROFILE_ROOT_QUERY_KEY, userId] as const;
}

export function useProfile() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? "";

  const query = useQuery<UserProfile>({
    queryKey: userId ? profileQueryKey(userId) : [...PROFILE_ROOT_QUERY_KEY, "anon"],
    queryFn: ({ signal }) => profileService.getProfile(signal),
    enabled: isAuthenticated && userId.length > 0,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (isUnauthenticatedError(error)) {
        return false;
      }
      if (isApiClientError(error) && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });

  // Fallback gracefully to the basic authenticated session fields ONLY for display identity
  // when needed while clearly exposing real loading/error states.
  const profile: UserProfile | null =
    query.data ??
    (user && !query.isPending && query.isError
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: "",
          bio: "",
          profileImage: user.profileImage,
          role: user.role,
          accountStatus: user.accountStatus,
          verificationStatus: user.verificationStatus,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        }
      : null);

  return {
    ...query,
    profile,
    hasLoadedRemoteProfile: Boolean(query.data),
  };
}
