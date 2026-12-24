"use client";

import { useEffect } from "react";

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
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Appointment booking route error:", error);
    }
  }, [error]);

  return (
    <Container className="py-12 sm:py-16">
      <ErrorState
        title="Something went wrong"
        message="We couldn't load the appointment booking page right now. Please try again or browse available specialists."
        onRetry={reset}
        homeHref={PUBLIC_ROUTES.DOCTORS}
        homeLabel="Find Specialists"
      />
    </Container>
  );
}
