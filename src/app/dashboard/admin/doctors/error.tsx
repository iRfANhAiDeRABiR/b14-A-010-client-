"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminDoctorsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Doctor Verification Queue"
        message="An unexpected error interrupted loading specialist verification records. Retry below or return to the administrator overview."
        onRetry={reset}
        homeHref={ADMIN_ROUTES.ROOT}
      />
      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={ADMIN_ROUTES.ROOT}>Return to Overview</Link>
        </Button>
      </div>
    </div>
  );
}
