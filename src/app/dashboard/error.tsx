"use client";

import { useEffect } from "react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { PRIVATE_ROUTES } from "@/constants/routes";

export default function DashboardRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Dashboard route error:", error);
    }
  }, [error]);

  return (
    <div className="py-8">
      <DashboardError
        title="Something went wrong in the dashboard"
        message="We couldn't load this dashboard section right now. Please try again or return to your dashboard home."
        onRetry={reset}
        homeHref={PRIVATE_ROUTES.DASHBOARD}
        homeLabel="Return to Dashboard"
      />
    </div>
  );
}
