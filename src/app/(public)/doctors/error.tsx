"use client";

import * as React from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface DoctorsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DoctorsError({ error, reset }: DoctorsErrorProps) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Doctors catalog route error:", error);
    }
  }, [error]);

  return (
    <Container className="py-14 sm:py-20">
      <ErrorState
        title="Unable to load specialist directory"
        message="We couldn't load specialists right now. Please try again or return to the homepage."
        onRetry={reset}
        retryLabel="Try again"
        homeHref={PUBLIC_ROUTES.HOME}
        homeLabel="Back to Home"
      />
    </Container>
  );
}
