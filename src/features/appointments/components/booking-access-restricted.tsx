"use client";

import Link from "next/link";
import { ArrowRight, ShieldAlert, Stethoscope } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardPath } from "@/features/auth/utils/auth.utils";

export function BookingAccessRestricted() {
  const { user } = useAuth();
  const dashboardHref = user ? getDashboardPath(user.role) : PUBLIC_ROUTES.HOME;
  const roleLabel =
    user?.role === "operator"
      ? "Doctor / Operator"
      : user?.role === "admin"
        ? "Administrator"
        : "your current";

  return (
    <Container className="py-12 sm:py-16">
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 text-center shadow-xs sm:p-8"
      >
        <div className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-warning-subtle text-warning">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </div>

        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Patient Account Required
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Appointment booking and reservation management are restricted to
          patient accounts. You are currently signed in with a {roleLabel}{" "}
          account.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link href={dashboardHref} className="gap-1.5">
              <span>Go to My Dashboard</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>

          <Button asChild variant="outline">
            <Link href={PUBLIC_ROUTES.DOCTORS} className="gap-1.5">
              <Stethoscope className="size-4" aria-hidden="true" />
              <span>Browse Specialists</span>
            </Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
