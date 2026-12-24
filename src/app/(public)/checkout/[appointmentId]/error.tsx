"use client";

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
  return (
    <Container className="py-12 sm:py-16">
      <ErrorState
        title="Unable to load payment checkout"
        message={
          error.message ||
          "An unexpected error occurred while preparing your payment checkout."
        }
        onRetry={reset}
        homeHref={PATIENT_ROUTES.ROOT}
        homeLabel="Go to Patient Dashboard"
      />
    </Container>
  );
}
