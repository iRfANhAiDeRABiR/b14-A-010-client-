"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminTicketsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Support Tickets"
        message="An unexpected error interrupted loading support ticket submissions."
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
