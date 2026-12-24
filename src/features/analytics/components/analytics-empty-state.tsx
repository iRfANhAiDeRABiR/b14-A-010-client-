"use client";

import Link from "next/link";
import { CalendarClock, ChartNoAxesCombined } from "lucide-react";

import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";

export interface AnalyticsEmptyStateProps {
  variant: "no_appointments" | "empty_period";
  onResetPeriod?: () => void;
}

export function AnalyticsEmptyState({
  variant,
  onResetPeriod,
}: AnalyticsEmptyStateProps) {
  if (variant === "empty_period") {
    return (
      <DashboardEmptyState
        icon={ChartNoAxesCombined}
        title="No activity was recorded during the selected period"
        description="No scheduled consultations, verified payments, or reviews match the selected reporting dates."
        action={
          onResetPeriod ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onResetPeriod}
            >
              Change Date Range
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <DashboardEmptyState
      icon={CalendarClock}
      title="Your consultation activity will appear here"
      description="Create consultation slots and start managing appointments to see your performance statistics."
      action={
        <Button asChild size="sm" className="gap-1.5">
          <Link href={OPERATOR_ROUTES.SLOTS}>
            <CalendarClock className="size-4" aria-hidden="true" />
            <span>Manage Schedule</span>
          </Link>
        </Button>
      }
    />
  );
}
