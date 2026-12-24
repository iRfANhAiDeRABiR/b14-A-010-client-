"use client";

import * as React from "react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface AIHealthAssistantErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AIHealthAssistantError({
  error,
  reset,
}: AIHealthAssistantErrorProps) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("AI Health Assistant error:", error);
    }
  }, [error]);

  return (
    <Container className="py-16 sm:py-24">
      <ErrorState
        title="Unable to load AI Health Assistant"
        message="We couldn't display the AI Health Assistant right now. You can retry or explore CareSync specialists directly."
        onRetry={reset}
        retryLabel="Try again"
        homeHref={PUBLIC_ROUTES.DOCTORS}
        homeLabel="Browse Specialists"
      />
    </Container>
  );
}
