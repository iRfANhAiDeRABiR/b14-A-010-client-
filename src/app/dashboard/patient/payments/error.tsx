"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function PatientPaymentsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to display payment history"
        message="An unexpected error occurred while loading your consultation payments."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.ROOT}>Return to Patient Overview</Link>
        </Button>
      </div>
    </div>
  );
}
