"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";

export default function OperatorScheduleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Manage Schedule"
        message="An unexpected error interrupted loading your consultation calendar. Retry below or return to the doctor overview."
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
