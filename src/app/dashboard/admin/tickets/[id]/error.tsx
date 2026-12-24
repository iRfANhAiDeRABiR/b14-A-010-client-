"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminTicketDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Support Ticket Details"
        message="An unexpected error interrupted loading this support ticket."
        onRetry={reset}
        homeHref={ADMIN_ROUTES.TICKETS}
        homeLabel="Back to Support Tickets"
      />
      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={ADMIN_ROUTES.TICKETS}>Back to Support Tickets</Link>
        </Button>
      </div>
    </div>
  );
}
