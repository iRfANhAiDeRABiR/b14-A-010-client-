"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminDoctorApplicationError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Doctor Application Details"
        message="An unexpected error interrupted loading this specialist's credential application."
        onRetry={reset}
        homeHref={ADMIN_ROUTES.DOCTORS}
        homeLabel="Back to Verification Queue"
      />
      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={ADMIN_ROUTES.DOCTORS}>Back to Verification Queue</Link>
        </Button>
      </div>
    </div>
  );
}
