"use client";

import * as React from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface DoctorDetailsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DoctorDetailsError({
  error,
  reset,
}: DoctorDetailsErrorProps) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Doctor details route error:", error);
    }
  }, [error]);

  return (
    <Container className="py-16 sm:py-24">
      <ErrorState
        title="Unable to load specialist profile"
        message="We couldn't load this specialist's details right now. Please try again or browse other specialists."
        onRetry={reset}
        retryLabel="Try again"
        homeHref={PUBLIC_ROUTES.DOCTORS}
        homeLabel="Browse Specialists"
      />
    </Container>
  );
}
