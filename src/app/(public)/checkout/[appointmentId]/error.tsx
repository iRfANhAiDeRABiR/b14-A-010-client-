"use client";

import { useEffect } from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Checkout route error:", error);
    }
  }, [error]);

  return (
    <Container className="py-12 sm:py-16">
      <ErrorState
        title="Something went wrong"
        message="We couldn't load your payment checkout right now. Please try again or return to your Patient Dashboard."
        onRetry={reset}
        homeHref={PATIENT_ROUTES.ROOT}
        homeLabel="Go to Patient Dashboard"
      />
    </Container>
  );
}
