"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";

export default function OperatorConsultationDetailError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Consultation Workspace"
        message="An unexpected error occurred while opening this consultation record. Retry below or return to the Patient Queue."
        onRetry={reset}
      />

      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={OPERATOR_ROUTES.QUEUE}>Return to Patient Queue</Link>
        </Button>
      </div>
    </div>
  );
}
