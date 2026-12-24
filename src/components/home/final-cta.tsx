"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard, Stethoscope } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { AUTH_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardPath } from "@/features/auth/utils/auth.utils";
import type { UserRole } from "@/types";

function getDashboardActionLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Admin Dashboard";
    case "operator":
      return "Doctor Dashboard";
    case "patient":
    default:
      return "My Dashboard";
  }
}

export function FinalCta() {
  const { user, isAuthenticated } = useAuth();

  const secondaryHref =
    isAuthenticated && user
      ? getDashboardPath(user.role)
      : AUTH_ROUTES.REGISTER;
  const secondaryLabel =
    isAuthenticated && user
      ? getDashboardActionLabel(user.role)
      : "Create an Account";

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-background py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="relative overflow-hidden rounded-[24px] border border-primary/20 bg-hero-bg px-6 py-10 shadow-xs sm:px-10 sm:py-12 lg:px-14 lg:py-14 dark:border-border dark:bg-card">
          <div className="mx-auto flex max-w-3xl flex-col items-center space-y-6 text-center">
            <div className="space-y-3">
              <h2
                id="final-cta-heading"
                className="font-heading text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight font-bold tracking-tight text-navy dark:text-foreground"
              >
                Ready to find the right care?
              </h2>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Explore verified specialists, choose a convenient appointment,
                and take the next step in your healthcare journey.
              </p>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-3 pt-1 sm:w-auto sm:flex-row">
              <Button
                size="lg"
                asChild
                className="h-12 w-full px-7 text-sm font-semibold sm:w-auto sm:text-base"
              >
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <Stethoscope className="size-4" aria-hidden="true" />
                  <span>Find a Specialist</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                variant="outline"
                size="lg"
                asChild
                className="h-12 w-full bg-card px-7 text-sm font-semibold sm:w-auto sm:text-base"
              >
                <Link href={secondaryHref}>
                  {isAuthenticated ? (
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                  ) : null}
                  <span>{secondaryLabel}</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
