"use client";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { PRIVATE_ROUTES } from "@/constants/routes";

export default function DashboardRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-8">
      <DashboardError
        title="Something went wrong in the dashboard"
        message={
          error.message ||
          "An unexpected error occurred while rendering this workspace section."
        }
        onRetry={reset}
        homeHref={PRIVATE_ROUTES.DASHBOARD}
        homeLabel="Return to Dashboard"
      />
    </div>
  );
}
