"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  buildLoginRedirectUrl,
  canRoleAccessPath,
  getDashboardPath,
} from "@/features/auth/utils/auth.utils";
import type { UserRole } from "@/types";

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: readonly UserRole[];
  fallbackRedirect?: string;
  loadingLabel?: string;
  loadingFallback?: React.ReactNode;
  unauthorizedFallback?: React.ReactNode;
}

function ProtectedRouteContent({
  children,
  allowedRoles,
  fallbackRedirect,
  loadingLabel = "Verifying your CareSync session...",
  loadingFallback,
  unauthorizedFallback,
}: ProtectedRouteProps) {
  const { user, status, refetchUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.toString();
  const currentDestination = currentSearch
    ? `${pathname}?${currentSearch}`
    : pathname;

  const isRoleAllowed = React.useMemo(() => {
    if (!user) {
      return false;
    }

    if (allowedRoles && allowedRoles.length > 0) {
      return allowedRoles.includes(user.role);
    }

    return canRoleAccessPath(user.role, pathname);
  }, [user, allowedRoles, pathname]);

  React.useEffect(() => {
    if (status === "initializing" || status === "unavailable") {
      return;
    }

    if (!user) {
      const loginUrl = buildLoginRedirectUrl(currentDestination);
      router.replace(loginUrl);
      return;
    }

    if (!isRoleAllowed) {
      if (unauthorizedFallback) {
        return;
      }
      const destination = fallbackRedirect ?? getDashboardPath(user.role);
      if (destination !== pathname) {
        router.replace(destination);
      }
    }
  }, [
    status,
    user,
    isRoleAllowed,
    currentDestination,
    fallbackRedirect,
    unauthorizedFallback,
    pathname,
    router,
  ]);

  if (status === "initializing") {
    if (loadingFallback) {
      return <>{loadingFallback}</>;
    }

    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="lg" label={loadingLabel} centered />
      </Container>
    );
  }

  if (status === "unavailable") {
    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <div className="w-full max-w-lg">
          <ErrorState
            title="Unable to verify your session"
            message="We couldn't connect to the CareSync server to verify your account. Please try again in a moment."
            onRetry={() => {
              void refetchUser();
            }}
            retryLabel="Retry connection"
            homeHref={PUBLIC_ROUTES.HOME}
            homeLabel="Back to Home"
          />
        </div>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="md" label="Redirecting to sign in..." centered />
      </Container>
    );
  }

  if (!isRoleAllowed) {
    if (unauthorizedFallback) {
      return <>{unauthorizedFallback}</>;
    }

    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner
          size="md"
          label="Redirecting to your dashboard..."
          centered
        />
      </Container>
    );
  }

  return <>{children}</>;
}

export function ProtectedRoute(props: ProtectedRouteProps) {
  return (
    <React.Suspense
      fallback={
        props.loadingFallback ?? (
          <Container className="flex min-h-[60vh] items-center justify-center py-16">
            <LoadingSpinner
              size="lg"
              label={props.loadingLabel ?? "Verifying your CareSync session..."}
              centered
            />
          </Container>
        )
      }
    >
      <ProtectedRouteContent {...props} />
    </React.Suspense>
  );
}
