"use client";

import * as React from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface ContactErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ContactError({ error, reset }: ContactErrorProps) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Contact page error:", error);
    }
  }, [error]);

  return (
    <Container className="py-16 sm:py-24">
      <ErrorState
        title="Unable to load CareSync Support"
        message="We couldn't display the Contact & Support page right now. Please try again or return to the homepage."
        onRetry={reset}
        retryLabel="Try again"
        homeHref={PUBLIC_ROUTES.HOME}
        homeLabel="Back to Home"
      />
    </Container>
  );
}
