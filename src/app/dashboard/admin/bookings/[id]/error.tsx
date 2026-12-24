"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminBookingDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Appointment Details"
        message="An unexpected error interrupted loading this appointment record."
        onRetry={reset}
        homeHref={ADMIN_ROUTES.BOOKINGS}
        homeLabel="Back to All Appointments"
      />
      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={ADMIN_ROUTES.BOOKINGS}>Back to All Appointments</Link>
        </Button>
      </div>
    </div>
  );
}
