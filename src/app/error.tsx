"use client";

import { useEffect } from "react";

import { Container, ErrorState } from "@/components/shared";
import { PUBLIC_ROUTES } from "@/constants/routes";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("CareSync application boundary error:", error);
    }
  }, [error]);

  return (
    <Container
      as="main"
      className="flex min-h-screen flex-col items-center justify-center py-16"
    >
      <div className="w-full max-w-lg">
        <ErrorState
          title="We ran into an unexpected problem"
          message="This page could not be loaded right now. Please retry the request or return to the CareSync home page."
          onRetry={reset}
          retryLabel="Try again"
          homeHref={PUBLIC_ROUTES.HOME}
          homeLabel="Return to Home"
        />
      </div>
    </Container>
  );
}
