"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function PatientDashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Something went wrong loading your patient dashboard"
        message="An unexpected error interrupted this dashboard view. Retry below or navigate to your appointments list."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>Open My Appointments</Link>
        </Button>
      </div>
    </div>
  );
}
