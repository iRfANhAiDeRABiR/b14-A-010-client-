"use client";

import Link from "next/link";
import { ArrowLeft, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react";

import { BrandMark } from "@/components/shared/brand-mark";
import { Container } from "@/components/shared/container";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AUTH_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardPath } from "@/features/auth/utils/auth.utils";

export function UnauthorizedAccess() {
  const { user, status, isAuthenticated } = useAuth();

  if (status === "initializing") {
    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="md" label="Checking your CareSync session..." centered />
      </Container>
    );
  }

  const dashboardHref =
    isAuthenticated && user ? getDashboardPath(user.role) : null;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-14 sm:py-20">
      <div
        role="alert"
        className="flex w-full max-w-lg flex-col items-center rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-xs sm:px-10 sm:py-12"
      >
        <BrandMark size="md" className="mb-6" />

        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-warning-border bg-warning-subtle text-warning">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </div>

        <Badge
          variant="outline"
          className="mb-3 border-warning-border bg-warning-subtle text-warning"
        >
          Unauthorized Access
        </Badge>

        <h1 className="font-heading text-[clamp(1.5rem,3vw,2rem)] leading-tight font-bold tracking-tight text-foreground">
          Access Restricted
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          You don&apos;t have permission to access this page. Please use an
          authorized CareSync account or return to your available workspace.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {dashboardHref ? (
            <Button asChild size="lg">
              <Link href={dashboardHref}>
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <span>Return to My Dashboard</span>
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href={AUTH_ROUTES.LOGIN}>
                <LogIn className="size-4" aria-hidden="true" />
                <span>Login</span>
              </Link>
            </Button>
          )}

          <Button asChild variant="outline" size="lg">
            <Link href={PUBLIC_ROUTES.HOME}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
