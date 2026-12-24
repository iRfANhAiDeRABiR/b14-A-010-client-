"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function PatientAppointmentDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to render appointment details"
        message="An unexpected error occurred while displaying this consultation record."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>Back to My Appointments</Link>
        </Button>
      </div>
    </div>
  );
}
