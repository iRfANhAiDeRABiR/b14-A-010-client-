"use client";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PUBLIC_ROUTES } from "@/constants/routes";

export default function BookDoctorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container className="py-12 sm:py-16">
      <ErrorState
        title="Unable to load appointment booking"
        message={
          error.message ||
          "An unexpected error occurred while preparing the appointment booking page."
        }
        onRetry={reset}
        homeHref={PUBLIC_ROUTES.DOCTORS}
        homeLabel="Find Specialists"
      />
    </Container>
  );
}
