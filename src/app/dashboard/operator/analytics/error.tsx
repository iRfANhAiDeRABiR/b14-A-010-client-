"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";

export default function OperatorAnalyticsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Analytics & Earnings"
        message="An unexpected error interrupted loading your revenue and consultation charts. Retry below or return to the overview."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={OPERATOR_ROUTES.ROOT}>Return to Overview</Link>
        </Button>
      </div>
    </div>
  );
}
