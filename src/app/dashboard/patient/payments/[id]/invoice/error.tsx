"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES } from "@/constants/routes";

export default function PatientPaymentInvoiceError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to render invoice preview"
        message="An unexpected error prevented rendering this consultation receipt preview."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.PAYMENTS}>Back to Payment History</Link>
        </Button>
      </div>
    </div>
  );
}
