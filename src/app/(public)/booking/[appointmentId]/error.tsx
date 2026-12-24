"use client";

import { useEffect } from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function BookingReservationError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Booking reservation error:", error);
    }
  }, [error]);

  return (
    <Container className="py-12 sm:py-16">
      <ErrorState
        title="Something went wrong"
        message="We couldn't load this appointment reservation right now. Please try again or review your appointments."
        onRetry={reset}
        homeHref={PATIENT_ROUTES.APPOINTMENTS}
        homeLabel="View My Appointments"
      />
    </Container>
  );
}
