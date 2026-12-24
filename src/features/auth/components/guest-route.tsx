"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Container } from "@/components/shared/container";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { resolvePostAuthRedirect } from "@/features/auth/utils/auth.utils";

export interface GuestRouteProps {
  children: React.ReactNode;
}

function GuestRouteContent({ children }: GuestRouteProps) {
  const { user, status } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");

  React.useEffect(() => {
    if (status === "authenticated" && user) {
      const destination = resolvePostAuthRedirect(user.role, rawReturnTo);
      router.replace(destination);
    }
  }, [status, user, rawReturnTo, router]);

  if (status === "initializing") {
    return (
      <Container className="flex min-h-dvh items-center justify-center py-16">
        <LoadingSpinner size="lg" label="Checking session..." centered />
      </Container>
    );
  }

  if (status === "authenticated" && user) {
    return (
      <Container className="flex min-h-dvh items-center justify-center py-16">
        <LoadingSpinner size="md" label="Redirecting to CareSync..." centered />
      </Container>
    );
  }

  return <>{children}</>;
}

export function GuestRoute({ children }: GuestRouteProps) {
  return (
    <React.Suspense
      fallback={
        <Container className="flex min-h-dvh items-center justify-center py-16">
          <LoadingSpinner size="lg" label="Loading..." centered />
        </Container>
      }
    >
      <GuestRouteContent>{children}</GuestRouteContent>
    </React.Suspense>
  );
}
